/*
 * Path-gateway runtime shim for Next.js static exports.
 *
 * The export is served under an arbitrary path prefix (e.g. /ipfs/<cid>/)
 * while the Next app-router runtime was built with an empty basePath and
 * therefore issues ORIGIN-ROOT absolute URLs ("/index.txt", "/token/",
 * history.pushState("/token")). This shim derives the prefix at runtime from
 * the injected <base href> and rewrites such URLs onto the prefix.
 *
 * Must be loaded as an EXTERNAL same-origin script before any Next script.
 * No eval / no inline-only APIs, so it also works under a CSP that only has
 * default-src 'self'.
 */
(function () {
  "use strict";

  // Turbopack resolves lazy chunks through this base; set here (instead of an
  // inline script) so strict-CSP gateways only have to allow this one file.
  globalThis.TURBOPACK_CHUNK_BASE_PATH = "_next/";

  if (window.__PATH_GATEWAY_SHIM__) return;
  window.__PATH_GATEWAY_SHIM__ = true;

  var ORIGIN = location.origin;
  var baseEl = document.querySelector("base[href]");
  var baseHref = baseEl ? baseEl.getAttribute("href") : "./";

  // At the site root base is "./" -> the current directory; on /token/ it is
  // "../" -> still the site root. Strip the trailing slash for concatenation.
  var PREFIX;
  try {
    PREFIX = new URL(baseHref, location.href).pathname.replace(/\/+$/, "");
  } catch {
    PREFIX = "";
  }

  function underPrefix(path) {
    if (PREFIX === "") return true;
    return (
      path === PREFIX ||
      path.indexOf(PREFIX + "/") === 0 ||
      path.indexOf(PREFIX + "?") === 0 ||
      path.indexOf(PREFIX + "#") === 0
    );
  }

  /**
   * Rewrite a URL-ish value onto the gateway prefix.
   * - root-absolute paths ("/x", not "//x") get the prefix prepended
   * - same-origin absolute http(s) URLs are reduced to their path and prefixed
   * - cross-origin http(s) URLs, scheme-relative URLs and already-prefixed
   *   paths are left alone
   * - relative URLs are left alone: the <base href> already resolves them
   * Returns the original value when nothing changes (so callers can detect).
   */
  function rewrite(url) {
    if (url == null) return url;
    var s = String(url);
    if (s === "") return url;

    if (/^https?:\/\//i.test(s)) {
      var abs;
      try {
        abs = new URL(s);
      } catch {
        return url;
      }
      if (abs.origin !== ORIGIN) return url; // cross-origin: never rewrite
      s = abs.pathname + abs.search + abs.hash;
    } else if (s.indexOf("//") === 0) {
      return url; // protocol-relative: leave alone
    } else if (s.charAt(0) !== "/") {
      return url; // relative: <base> handles the prefix
    }

    if (PREFIX === "" || underPrefix(s)) return url;

    return PREFIX + s;
  }

  // 1. fetch (covers Next router prefetch HEAD and RSC GET requests)
  if (typeof window.fetch === "function") {
    var nativeFetch = window.fetch;
    window.fetch = function (input, init) {
      var rewritten = input;
      try {
        if (typeof input === "string") {
          rewritten = rewrite(input);
        } else if (input instanceof URL) {
          var u = rewrite(input.href);
          if (u !== input.href) rewritten = new URL(u, location.href).href;
        } else if (typeof Request !== "undefined" && input instanceof Request) {
          var r = rewrite(input.url);
          if (r !== input.url) rewritten = new Request(new URL(r, location.href).href, input);
        }
      } catch {
        rewritten = input;
      }
      return nativeFetch.call(this, rewritten, init);
    };
  }

  // 2. XMLHttpRequest (older router paths / third-party code)
  if (typeof XMLHttpRequest !== "undefined") {
    var nativeOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (method, url) {
      var args = Array.prototype.slice.call(arguments);
      try {
        args[1] = rewrite(url);
      } catch {}
      return nativeOpen.apply(this, args);
    };
  }

  // 3. history.pushState / replaceState (client-side navigations)
  ["pushState", "replaceState"].forEach(function (name) {
    var native = window.history && window.history[name];
    if (typeof native !== "function") return;
    window.history[name] = function () {
      var args = Array.prototype.slice.call(arguments);
      try {
        if (args.length > 2) args[2] = rewrite(args[2]);
      } catch {}
      return native.apply(this, args);
    };
  });

  // 4. DOM URL attributes set by the client runtime. HTML relativization only
  //    covers markup; module-level constants like "/artwork/obs-256.png" are
  //    re-applied by React on the client and would otherwise escape the prefix.
  function rewriteSrcset(value) {
    if (typeof value !== "string" || (value.charAt(0) !== "/" && value.indexOf(", /") === -1)) return value;
    return value
      .split(",")
      .map(function (part) {
        var m = part.match(/^(\s*)(\S+)([\s\S]*)$/);
        return m ? m[1] + rewrite(m[2]) + m[3] : part;
      })
      .join(",");
  }

  var URL_ATTRS = { src: 1, href: 1, poster: 1, action: 1 };
  if (typeof Element !== "undefined" && Element.prototype.setAttribute) {
    var nativeSetAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      try {
        var n = String(name).toLowerCase();
        if (n === "srcset") value = rewriteSrcset(value);
        else if (URL_ATTRS[n]) value = rewrite(value);
      } catch {}
      return nativeSetAttribute.call(this, name, value);
    };
  }

  function patchProperty(proto, prop, transform) {
    if (!proto) return;
    var desc = Object.getOwnPropertyDescriptor(proto, prop);
    if (!desc || !desc.set) return;
    Object.defineProperty(proto, prop, {
      configurable: true,
      enumerable: desc.enumerable,
      get: desc.get,
      set: function (value) {
        try {
          value = transform ? transform(value) : rewrite(value);
        } catch {}
        return desc.set.call(this, value);
      },
    });
  }

  if (typeof HTMLImageElement !== "undefined") {
    patchProperty(HTMLImageElement.prototype, "src");
    patchProperty(HTMLImageElement.prototype, "srcset", rewriteSrcset);
  }
  if (typeof HTMLScriptElement !== "undefined") {
    patchProperty(HTMLScriptElement.prototype, "src");
  }
  if (typeof HTMLLinkElement !== "undefined") {
    patchProperty(HTMLLinkElement.prototype, "href");
  }
  if (typeof HTMLSourceElement !== "undefined") {
    patchProperty(HTMLSourceElement.prototype, "src");
    patchProperty(HTMLSourceElement.prototype, "srcset", rewriteSrcset);
  }
  if (typeof HTMLIFrameElement !== "undefined") {
    patchProperty(HTMLIFrameElement.prototype, "src");
  }

  // Catch dynamic script/link insertion where src/href is assigned before
  // insertion or via non-patched code paths.
  function rewriteNodeUrl(node) {
    try {
      if (!node || node.nodeType !== 1) return;
      var tag = node.tagName;
      if (tag === "SCRIPT") {
        var s = node.getAttribute("src");
        var rs = rewrite(s);
        if (rs !== s) node.setAttribute("src", rs);
      } else if (tag === "LINK") {
        var h = node.getAttribute("href");
        var rh = rewrite(h);
        if (rh !== h) node.setAttribute("href", rh);
      } else if (tag === "IMG" || tag === "SOURCE") {
        var is = node.getAttribute("src");
        var ris = rewrite(is);
        if (ris !== is) node.setAttribute("src", ris);
        var ss = node.getAttribute("srcset");
        if (ss) {
          var rss = rewriteSrcset(ss);
          if (rss !== ss) node.setAttribute("srcset", rss);
        }
      }
    } catch {}
  }

  function patchInsert(proto, method) {
    var native = proto && proto[method];
    if (typeof native !== "function") return;
    proto[method] = function (node) {
      rewriteNodeUrl(node);
      return native.apply(this, arguments);
    };
  }
  if (typeof Node !== "undefined") {
    patchInsert(Node.prototype, "appendChild");
    patchInsert(Node.prototype, "insertBefore");
  }
  if (typeof Element !== "undefined") {
    patchInsert(Element.prototype, "append");
    patchInsert(Element.prototype, "prepend");
  }
})();
