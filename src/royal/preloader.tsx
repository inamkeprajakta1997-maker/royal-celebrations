import { useEffect, useState } from "react";
import { brand, type Content } from "./content";

const sessionKey = "royal-preloader-seen";

export const preloaderScript =
  'try{if(sessionStorage.getItem("' +
  sessionKey +
  '"))document.documentElement.setAttribute("data-royal-preloader-skip","")}catch{}';

export function Preloader({ settings }: { settings: Content["settings"] }) {
  const [visible, setVisible] = useState(true);
  function close() {
    try {
      sessionStorage.setItem(sessionKey, "1");
    } catch {
      // The loader can still close when browser storage is unavailable.
    }
    setVisible(false);
  }

  useEffect(() => {
    if (
      !visible ||
      !settings.intro ||
      document.documentElement.hasAttribute("data-royal-preloader-skip") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    let minimumElapsed = false;
    let loaded = document.readyState === "complete";
    function onLoad() {
      loaded = true;
      if (minimumElapsed) close();
    }
    const minimum = window.setTimeout(() => {
      minimumElapsed = true;
      if (loaded) close();
    }, 650);
    const maximum = window.setTimeout(close, 2000);
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.clearTimeout(minimum);
      window.clearTimeout(maximum);
      window.removeEventListener("load", onLoad);
    };
  }, [settings.intro, visible]);

  if (!visible || !settings.intro) return null;

  return (
    <div
      className="royal royal-preloader"
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "royal-preloader-release"
        )
          close();
      }}
    >
      <div className="royal-preloader-mark" role="status">
        <img
          src={settings.logo || undefined}
          alt=""
          width={84}
          height={84}
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
        <span>{brand}</span>
        <small>Loading</small>
      </div>
      <button type="button" onClick={close}>
        Skip loading
      </button>
    </div>
  );
}
