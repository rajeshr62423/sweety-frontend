import React, { useEffect, useMemo, useState } from "react";
import { Lottie } from "lottie-react";
import { ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Header from "../../components/layout/Header";
import { useTheme } from "../../theme/ThemeContext";
import { getThemedBot404 } from "../../utils/lottieTheme";

const NotFoundPage = () => {
  const navigate = useNavigate();
  const { themeName } = useTheme();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Dynamically supply the cached Light or Dark Lottie variant matching ThemeContext
  const animationSrc = useMemo(() => getThemedBot404(themeName), [themeName]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "404 — Page Not Found | Sweety";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event) => setPrefersReducedMotion(event.matches);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/readings", { replace: true });
    }
  };

  return (
    <>
      <Header showBrand />
      <main className="notfound-page" aria-labelledby="notfound-heading">
        <div className="notfound-card">
          <div className="notfound-lottie-wrap" aria-hidden="true">
            <Lottie
              key={`${themeName}-${prefersReducedMotion ? "static" : "anim"}`}
              src={animationSrc}
              loop={!prefersReducedMotion}
              autoplay={!prefersReducedMotion}
              className="notfound-lottie"
            />
          </div>

          <h1 id="notfound-heading">Page Not Found</h1>
          <p className="notfound-desc">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved.
          </p>

          <div className="notfound-actions">
            <Button
              variant="primary"
              onClick={() => navigate("/readings", { replace: true })}
            >
              <Home size={16} strokeWidth={2} aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Button>

            <Button variant="outlined" onClick={handleGoBack}>
              <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
              <span>Go Back</span>
            </Button>
          </div>
        </div>
      </main>
    </>
  );
};

export default NotFoundPage;
