import {
  useEffect,
  useState,
} from "react";

import "./UpdateNotice.css";

const CHECK_INTERVAL =
  5 * 60 * 1000;

function UpdateNotice() {
  const [updateAvailable, setUpdateAvailable] =
    useState(false);

  useEffect(() => {
    let firstVersion = null;
    let intervalId;

    async function checkForUpdate() {
      try {
        const response = await fetch(
          `/?versionCheck=${Date.now()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          return;
        }

        const html =
          await response.text();

        const scripts = [
          ...html.matchAll(
            /<script[^>]+src="([^"]+)"/g
          ),
        ]
          .map((match) => match[1])
          .filter((src) =>
            src.includes("/assets/")
          )
          .sort()
          .join("|");

        if (!scripts) {
          return;
        }

        if (!firstVersion) {
          firstVersion = scripts;
          return;
        }

        if (scripts !== firstVersion) {
          setUpdateAvailable(true);
        }
      } catch (error) {
        console.debug(
          "Vorixo update check skipped.",
          error
        );
      }
    }

    checkForUpdate();

    intervalId = window.setInterval(
      checkForUpdate,
      CHECK_INTERVAL
    );

    function handleVisibilityChange() {
      if (
        document.visibilityState ===
        "visible"
      ) {
        checkForUpdate();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.clearInterval(intervalId);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  function installUpdate() {
    window.location.reload();
  }

  if (!updateAvailable) {
    return null;
  }

  return (
    <div
      className="update-notice"
      role="status"
      aria-live="polite"
    >
      <div className="update-notice-icon">
        ↑
      </div>

      <div className="update-notice-copy">
        <strong>
          New version available
        </strong>

        <span>
          Update Vorixo to get the latest
          improvements.
        </span>
      </div>

      <button
        type="button"
        onClick={installUpdate}
      >
        Update now
      </button>
    </div>
  );
}

export default UpdateNotice;