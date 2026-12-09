(function () {
  "use strict";

  const LOGIN_ENDPOINTS = [
    "/api/auth/login"
  ];

  const TOKEN_KEYS = [
    "token",
    "accessToken",
    "access_token",
    "jwt"
  ];

  function isLoginRequest(url) {
    if (!url) return false;

    return LOGIN_ENDPOINTS.some((endpoint) =>
      url.includes(endpoint)
    );
  }

  function extractToken(data) {
    if (!data || typeof data !== "object") {
      return null;
    }

    for (const key of TOKEN_KEYS) {
      if (typeof data[key] === "string" && data[key].length > 0) {
        return data[key];
      }
    }

    if (data.data && typeof data.data === "object") {
      for (const key of TOKEN_KEYS) {
        if (
          typeof data.data[key] === "string" &&
          data.data[key].length > 0
        ) {
          return data.data[key];
        }
      }
    }

    if (data.Result && typeof data.Result === "object") {
      for (const key of TOKEN_KEYS) {
        if (
          typeof data.Result[key] === "string" &&
          data.Result[key].length > 0
        ) {
          return data.Result[key];
        }
      }
    }

    return null;
  }

  function authorizeSwagger(token) {
    if (!window.ui || !window.ui.authActions) {
      console.warn("Swagger UI is not ready yet.");
      return;
    }

    window.ui.authActions.authorize({
      jwt: {
        name: "Authorization",
        schema: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        },
        value: token
      }
    });

    console.log("Swagger JWT authorization completed automatically.");
  }

  const originalFetch = window.fetch;

  window.fetch = async function (...args) {
    const response = await originalFetch.apply(this, args);

    try {
      const request = args[0];
      const url =
        typeof request === "string"
          ? request
          : request?.url;

      console.log("Swagger request:", url);

      if (isLoginRequest(url) && response.ok) {
        const clonedResponse = response.clone();

        const contentType =
          clonedResponse.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
          const data = await clonedResponse.json();

          console.log("Login response:", data);

          const token = extractToken(data);

          if (token) {
            console.log("JWT found:", token);

            setTimeout(() => {
              authorizeSwagger(token);
            }, 300);
          } else {
            console.warn(
              "Login succeeded, but JWT token was not found."
            );
          }
        }
      }
    } catch (error) {
      console.error(
        "Swagger JWT authorization error:",
        error
      );
    }

    return response;
  };
})();