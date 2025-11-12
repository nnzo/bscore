// Browser Detection Utilities
// Each detection returns an object with { passed, score, message, details }

/**
 * Detect webdriver presence
 */
export const detectWebdriver = () => {
    const indicators = [];

    if (navigator.webdriver) {
        indicators.push("navigator.webdriver is true");
    }

    if (window.document.documentElement.getAttribute("webdriver")) {
        indicators.push("documentElement has webdriver attribute");
    }

    if (navigator.plugins.length === 0 && navigator.mimeTypes.length === 0) {
        indicators.push("No plugins or mime types");
    }

    const passed = indicators.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(0, 10 - indicators.length * 3),
        message: passed
            ? "No webdriver detected"
            : "Webdriver indicators found",
        details: indicators.length > 0 ? indicators : ["Looks normal"],
    };
};

/**
 * Check for missing headless browser properties
 */
export const detectHeadlessProperties = () => {
    const missing = [];
    const suspicious = [];

    // Chrome headless specific checks
    if (!navigator.plugins || navigator.plugins.length === 0) {
        missing.push("No browser plugins");
    }

    if (navigator.languages && navigator.languages.length === 0) {
        missing.push("No languages array");
    }

    // Check for chrome property in wrong context
    if (window.chrome && !window.chrome.runtime) {
        suspicious.push("Chrome object exists but incomplete");
    }

    // Check permissions
    if (!navigator.permissions) {
        missing.push("Permissions API missing");
    }

    // Notification API
    if (!window.Notification) {
        missing.push("Notification API missing");
    }

    // Check for phantom/headless specific properties
    if (window._phantom || window.callPhantom) {
        suspicious.push("PhantomJS detected");
    }

    if (
        window._selenium ||
        window.__selenium_unwrapped ||
        window.__webdriver_script_fn
    ) {
        suspicious.push("Selenium artifacts detected");
    }

    const issues = [...missing, ...suspicious];
    const passed = issues.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(0, 10 - issues.length * 2),
        message: passed
            ? "All expected properties present"
            : "Missing or suspicious properties detected",
        details: issues.length > 0 ? issues : ["All properties look normal"],
    };
};

/**
 * Enumerate plugins
 */
export const detectPlugins = () => {
    const pluginCount = navigator.plugins.length;
    const mimeCount = navigator.mimeTypes.length;

    let score = 10;
    let message = "";
    const details = [];

    if (pluginCount === 0 && mimeCount === 0) {
        score = 0;
        message = "No plugins or MIME types (likely headless)";
        details.push(`Plugins: ${pluginCount}`, `MIME types: ${mimeCount}`);
    } else if (pluginCount < 2) {
        score = 5;
        message = "Very few plugins detected";
        details.push(`Plugins: ${pluginCount}`, `MIME types: ${mimeCount}`);
    } else {
        message = "Normal plugin count";
        details.push(`Plugins: ${pluginCount}`, `MIME types: ${mimeCount}`);

        // List some plugins
        for (let i = 0; i < Math.min(3, pluginCount); i++) {
            details.push(`- ${navigator.plugins[i].name}`);
        }
    }

    return {
        passed: score > 5,
        score,
        message,
        details,
    };
};

/**
 * Check browser language consistency
 */
export const detectLanguageMismatch = () => {
    const navLang = navigator.language;
    const navLangs = navigator.languages || [];
    const issues = [];

    if (!navLang) {
        issues.push("navigator.language is missing");
    }

    if (navLangs.length === 0) {
        issues.push("navigator.languages is empty");
    }

    if (navLang && navLangs.length > 0 && navLangs[0] !== navLang) {
        issues.push(`Language mismatch: ${navLang} vs ${navLangs[0]}`);
    }

    // Check if languages array is suspiciously uniform
    if (navLangs.length === 1 && navLangs[0] === "en-US") {
        issues.push("Only en-US language (suspicious)");
    }

    const passed = issues.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(3, 10 - issues.length * 3),
        message: passed
            ? "Language settings look normal"
            : "Language inconsistencies detected",
        details:
            issues.length > 0
                ? issues
                : [
                      `Language: ${navLang}`,
                      `Languages: [${navLangs.join(", ")}]`,
                  ],
    };
};

/**
 * Check screen resolution
 */
export const detectResolution = () => {
    const width = screen.width;
    const height = screen.height;
    const availWidth = screen.availWidth;
    const availHeight = screen.availHeight;

    const issues = [];
    const details = [
        `Resolution: ${width}x${height}`,
        `Available: ${availWidth}x${availHeight}`,
    ];

    // Common suspicious resolutions
    const suspiciousResolutions = [
        [800, 600],
        [1024, 768],
        [1280, 1024],
    ];

    if (suspiciousResolutions.some(([w, h]) => w === width && h === height)) {
        issues.push(`Too common/old resolution: ${width}x${height}`);
    }

    // Unusual resolutions
    if (width < 800 || height < 600) {
        issues.push("Resolution too small");
    }

    if (width === height) {
        issues.push("Square resolution (unusual)");
    }

    // Check if available equals total (no taskbar/dock)
    if (width === availWidth && height === availHeight) {
        issues.push("No OS chrome detected (suspicious)");
    }

    const passed = issues.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(4, 10 - issues.length * 3),
        message: passed
            ? "Screen resolution looks normal"
            : "Unusual screen configuration",
        details: [...details, ...issues],
    };
};

/**
 * Check color depth
 */
export const detectColorDepth = () => {
    const colorDepth = screen.colorDepth;
    const pixelDepth = screen.pixelDepth;

    const details = [
        `Color depth: ${colorDepth}`,
        `Pixel depth: ${pixelDepth}`,
    ];

    let passed = true;
    let score = 10;
    let message = "Color depth is normal";

    // Modern displays should be 24 or 32 bit
    if (colorDepth < 24) {
        passed = false;
        score = 3;
        message = "Color depth too low for modern display";
        details.push("Expected 24 or 32 bit color");
    } else if (colorDepth !== 24 && colorDepth !== 32) {
        passed = false;
        score = 6;
        message = "Unusual color depth";
    }

    if (colorDepth !== pixelDepth) {
        score = Math.min(score, 7);
        details.push("Color depth and pixel depth mismatch");
    }

    return {
        passed,
        score,
        message,
        details,
    };
};

/**
 * Detect available fonts (basic check)
 */
export const detectFonts = async () => {
    const baseFonts = ["monospace", "sans-serif", "serif"];
    const testFonts = [
        "Arial",
        "Verdana",
        "Times New Roman",
        "Courier New",
        "Georgia",
        "Palatino",
        "Garamond",
        "Comic Sans MS",
        "Trebuchet MS",
        "Impact",
        "Courier",
        "Helvetica",
    ];

    const detectedFonts = [];

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    const testString = "mmmmmmmmmmlli";
    const testSize = "72px";

    // Get baseline measurements
    const baselines = {};
    baseFonts.forEach((baseFont) => {
        context.font = `${testSize} ${baseFont}`;
        baselines[baseFont] = context.measureText(testString).width;
    });

    // Test each font
    testFonts.forEach((font) => {
        let detected = false;
        baseFonts.forEach((baseFont) => {
            context.font = `${testSize} '${font}', ${baseFont}`;
            const width = context.measureText(testString).width;
            if (width !== baselines[baseFont]) {
                detected = true;
            }
        });
        if (detected) {
            detectedFonts.push(font);
        }
    });

    const count = detectedFonts.length;
    let score = 10;
    let passed = true;
    let message = "Normal font collection";

    if (count === 0) {
        score = 0;
        passed = false;
        message = "No fonts detected (highly suspicious)";
    } else if (count < 3) {
        score = 4;
        passed = false;
        message = "Very few fonts available";
    } else if (count === testFonts.length) {
        score = 7;
        message = "All test fonts available (possibly spoofed)";
    }

    return {
        passed,
        score,
        message,
        details: [
            `Detected ${count}/${testFonts.length} test fonts`,
            ...detectedFonts.slice(0, 5).map((f) => `- ${f}`),
        ],
    };
};

/**
 * Check timezone consistency
 * Note: We can't directly check IP without an external service
 */
export const detectTimezone = () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = new Date().getTimezoneOffset();

    const issues = [];
    const details = [
        `Timezone: ${timezone}`,
        `Offset: UTC${offset <= 0 ? "+" : "-"}${Math.abs(offset / 60)}`,
    ];

    if (!timezone) {
        issues.push("Timezone information missing");
    }

    // Check if timezone string looks valid
    if (timezone && !timezone.includes("/")) {
        issues.push("Timezone format looks unusual");
    }

    // Check for common VPN/VM timezones
    const suspiciousTimezones = ["UTC", "Etc/UTC", "Etc/GMT"];
    if (suspiciousTimezones.includes(timezone)) {
        issues.push("Generic timezone (possible automation)");
    }

    const passed = issues.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(4, 10 - issues.length * 3),
        message: passed ? "Timezone looks normal" : "Timezone inconsistencies",
        details: [...details, ...issues],
    };
};

/**
 * Check if timezone matches IP geolocation
 */
export const detectTimezoneIPMismatch = async () => {
    const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const details = [`Browser timezone: ${browserTimezone}`];

    try {
        // Using ipapi.co for IP geolocation (free tier, no API key required)
        const response = await fetch("https://ipapi.co/json/", {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
        });

        if (!response.ok) {
            return {
                passed: true,
                score: 5,
                message: "Could not verify timezone/IP match",
                details: [...details, "IP geolocation service unavailable"],
            };
        }

        const data = await response.json();
        const ipTimezone = data.timezone;
        const ipCountry = data.country_name;
        const ipRegion = data.region;
        const ipCity = data.city;

        details.push(
            `IP location: ${ipCity}, ${ipRegion}, ${ipCountry}`,
            `IP timezone: ${ipTimezone}`,
        );

        const issues = [];

        if (!ipTimezone) {
            issues.push("Could not determine timezone from IP");
        } else if (browserTimezone !== ipTimezone) {
            issues.push(
                `Timezone mismatch: Browser reports ${browserTimezone} but IP is in ${ipTimezone}`,
            );

            // Check if it's a reasonable difference (same country, different zone)
            if (
                browserTimezone &&
                ipTimezone &&
                browserTimezone.split("/")[0] === ipTimezone.split("/")[0]
            ) {
                details.push(
                    "Note: Same region, different zone (less suspicious)",
                );
            } else {
                details.push("Warning: Completely different timezone region");
            }
        }

        const passed = issues.length === 0;

        return {
            passed,
            score: passed
                ? 10
                : browserTimezone &&
                    ipTimezone &&
                    browserTimezone.split("/")[0] === ipTimezone.split("/")[0]
                  ? 6
                  : 2,
            message: passed
                ? "Timezone matches IP location"
                : "Timezone/IP location mismatch",
            details: [...details, ...issues],
        };
    } catch (error) {
        return {
            passed: true,
            score: 5,
            message: "Could not verify timezone/IP match",
            details: [...details, `Error: ${error.message}`],
        };
    }
};

/**
 * Check User-Agent and headers
 */
export const detectUserAgent = () => {
    const ua = navigator.userAgent;
    const platform = navigator.platform;
    const vendor = navigator.vendor;

    const issues = [];
    const details = [
        `Platform: ${platform}`,
        `Vendor: ${vendor || "Not specified"}`,
        `UA: ${ua.substring(0, 60)}...`,
    ];

    if (!ua || ua.length < 20) {
        issues.push("User-Agent too short or missing");
    }

    // Check for headless indicators in UA
    if (ua.includes("HeadlessChrome") || ua.includes("Headless")) {
        issues.push("Headless browser in User-Agent");
    }

    // Check platform consistency
    if (ua.includes("Windows") && !platform.includes("Win")) {
        issues.push("Platform/UA mismatch (Windows)");
    }

    if (ua.includes("Mac") && !platform.includes("Mac")) {
        issues.push("Platform/UA mismatch (Mac)");
    }

    if (ua.includes("Linux") && !platform.includes("Linux")) {
        issues.push("Platform/UA mismatch (Linux)");
    }

    // Check vendor
    if (
        (ua.includes("Chrome") || ua.includes("Chromium")) &&
        vendor !== "Google Inc."
    ) {
        issues.push("Chrome browser but vendor is not Google");
    }

    const passed = issues.length === 0;

    return {
        passed,
        score: passed ? 10 : Math.max(2, 10 - issues.length * 3),
        message: passed
            ? "User-Agent looks normal"
            : "User-Agent inconsistencies",
        details: [...details, ...issues],
    };
};

/**
 * Check for missing browser APIs
 */
export const detectBrowserAPIs = () => {
    const expectedAPIs = {
        "Battery API": "getBattery" in navigator,
        "Permissions API": "permissions" in navigator,
        "MediaDevices API": "mediaDevices" in navigator,
        "Geolocation API": "geolocation" in navigator,
        "Notifications API": "Notification" in window,
        WebGL: (() => {
            try {
                const canvas = document.createElement("canvas");
                return !!(
                    canvas.getContext("webgl") ||
                    canvas.getContext("experimental-webgl")
                );
            } catch (e) {
                return false;
            }
        })(),
        WebRTC: "RTCPeerConnection" in window,
        "Service Worker": "serviceWorker" in navigator,
        "Web Storage": "localStorage" in window && "sessionStorage" in window,
        IndexedDB: "indexedDB" in window,
        WebSocket: "WebSocket" in window,
    };

    const missing = [];
    const present = [];

    Object.entries(expectedAPIs).forEach(([name, exists]) => {
        if (exists) {
            present.push(name);
        } else {
            missing.push(name);
        }
    });

    const totalAPIs = Object.keys(expectedAPIs).length;
    const missingCount = missing.length;
    const score = Math.round((present.length / totalAPIs) * 10);

    return {
        passed: missingCount <= 2,
        score,
        message:
            missingCount === 0
                ? "All expected APIs present"
                : `${missingCount} API(s) missing`,
        details: [
            `Present: ${present.length}/${totalAPIs}`,
            ...(missing.length > 0
                ? ["Missing:", ...missing.map((api) => `- ${api}`)]
                : []),
        ],
    };
};

/**
 * Enumerate media devices
 */
export const detectMediaDevices = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
        return {
            passed: false,
            score: 0,
            message: "MediaDevices API not available",
            details: ["API is missing - highly suspicious"],
        };
    }

    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === "videoinput");
        const audioInputs = devices.filter((d) => d.kind === "audioinput");
        const audioOutputs = devices.filter((d) => d.kind === "audiooutput");

        const details = [
            `Video inputs: ${videoInputs.length}`,
            `Audio inputs: ${audioInputs.length}`,
            `Audio outputs: ${audioOutputs.length}`,
        ];

        let score = 10;
        let passed = true;
        let message = "Normal media devices";

        if (devices.length === 0) {
            score = 0;
            passed = false;
            message = "No media devices found (suspicious)";
        } else if (videoInputs.length === 0 && audioInputs.length === 0) {
            score = 2;
            passed = false;
            message = "No cameras or microphones";
        } else if (videoInputs.length === 0) {
            score = 6;
            message = "No camera detected";
        } else if (audioInputs.length === 0) {
            score = 6;
            message = "No microphone detected";
        }

        return {
            passed,
            score,
            message,
            details,
        };
    } catch (error) {
        return {
            passed: false,
            score: 0,
            message: "Error enumerating devices",
            details: [error.message],
        };
    }
};

/**
 * Check WebGL vendor/renderer
 */
export const detectWebGL = () => {
    try {
        const canvas = document.createElement("canvas");
        const gl =
            canvas.getContext("webgl") ||
            canvas.getContext("experimental-webgl");

        if (!gl) {
            return {
                passed: false,
                score: 0,
                message: "WebGL not available",
                details: ["WebGL context could not be created"],
            };
        }

        const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
        if (!debugInfo) {
            return {
                passed: true,
                score: 7,
                message: "WebGL available but no debug info",
                details: ["Debug renderer info extension not available"],
            };
        }

        const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);

        const suspiciousVendors = [
            "VMware",
            "VirtualBox",
            "Parallels",
            "Microsoft Remote Display Adapter",
            "Microsoft Basic Render Driver",
            "llvmpipe",
            "SwiftShader",
        ];

        const details = [`Vendor: ${vendor}`, `Renderer: ${renderer}`];

        const issues = [];

        suspiciousVendors.forEach((suspicious) => {
            if (vendor.includes(suspicious) || renderer.includes(suspicious)) {
                issues.push(`VM/RDP indicator: ${suspicious}`);
            }
        });

        const passed = issues.length === 0;

        return {
            passed,
            score: passed ? 10 : Math.max(2, 10 - issues.length * 4),
            message: passed
                ? "WebGL vendor looks normal"
                : "VM/RDP indicators in WebGL",
            details: [...details, ...issues],
        };
    } catch (error) {
        return {
            passed: false,
            score: 0,
            message: "WebGL detection failed",
            details: [error.message],
        };
    }
};

/**
 * Run all detections
 */
export const runAllDetections = async () => {
    const results = {
        webdriver: detectWebdriver(),
        headlessProperties: detectHeadlessProperties(),
        plugins: detectPlugins(),
        languageMismatch: detectLanguageMismatch(),
        resolution: detectResolution(),
        colorDepth: detectColorDepth(),
        fonts: await detectFonts(),
        timezone: detectTimezone(),
        timezoneIPMismatch: await detectTimezoneIPMismatch(),
        userAgent: detectUserAgent(),
        browserAPIs: detectBrowserAPIs(),
        mediaDevices: await detectMediaDevices(),
        webgl: detectWebGL(),
    };

    // Calculate total score
    const totalScore = Object.values(results).reduce(
        (sum, result) => sum + result.score,
        0,
    );
    const maxScore = Object.keys(results).length * 10;
    const percentage = Math.round((totalScore / maxScore) * 100);

    return {
        results,
        totalScore,
        maxScore,
        percentage,
    };
};
