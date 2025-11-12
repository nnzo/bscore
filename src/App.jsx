import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Progress } from "./components/ui/progress";
import {
    Shield,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Loader2,
    RefreshCw,
} from "lucide-react";
import { runAllDetections } from "./utils/detections";

function App() {
    const [scanning, setScanning] = useState(true);
    const [scanResults, setScanResults] = useState(null);

    const runScan = async () => {
        setScanning(true);
        try {
            const results = await runAllDetections();
            setScanResults(results);
        } catch (error) {
            console.error("Error running detections:", error);
        } finally {
            setScanning(false);
        }
    };

    useEffect(() => {
        runScan();
    }, []);

    const getScoreColor = (percentage) => {
        if (percentage >= 80) return "text-green-600";
        if (percentage >= 60) return "text-yellow-600";
        if (percentage >= 40) return "text-orange-600";
        return "text-red-600";
    };

    const getScoreBgColor = (percentage) => {
        if (percentage >= 80) return "from-green-500 to-green-600";
        if (percentage >= 60) return "from-yellow-500 to-yellow-600";
        if (percentage >= 40) return "from-orange-500 to-orange-600";
        return "from-red-500 to-red-600";
    };

    const getScoreLabel = (percentage) => {
        if (percentage >= 80) return "Legitimate";
        if (percentage >= 60) return "Suspicious";
        if (percentage >= 40) return "Very Suspicious";
        return "Highly Suspicious";
    };

    const checkLabels = {
        webdriver: "Webdriver Detection",
        headlessProperties: "Headless Properties",
        plugins: "Browser Plugins",
        languageMismatch: "Language Consistency",
        resolution: "Screen Resolution",
        colorDepth: "Color Depth",
        fonts: "Available Fonts",
        timezone: "Timezone Settings",
        timezoneIPMismatch: "Timezone/IP Match",
        userAgent: "User-Agent",
        browserAPIs: "Browser APIs",
        mediaDevices: "Media Devices",
        webgl: "WebGL Vendor",
    };

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="text-center space-y-2 mb-8">
                    <div className="flex items-center justify-center gap-3 mb-2">
                        <Shield className="w-12 h-12 text-primary" />
                        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
                            Browser Score
                        </h1>
                    </div>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Measure how legitimate your browser and machine appear
                        by detecting common automation and virtualization
                        indicators
                    </p>
                </div>

                {/* Results */}
                {scanning && !scanResults && (
                    <Card className="border-2">
                        <CardContent className="pt-6 text-center space-y-4">
                            <div className="flex justify-center">
                                <Loader2 className="w-16 h-16 animate-spin text-primary" />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold mb-2">
                                    Scanning Your Browser
                                </h3>
                                <p className="text-muted-foreground">
                                    Analyzing your browser's fingerprint...
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {scanResults && (
                    <>
                        {/* Overall Score Card */}
                        <Card className="border-2">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-2xl">
                                            Overall Browser Score
                                        </CardTitle>
                                        <CardDescription>
                                            Based on{" "}
                                            {
                                                Object.keys(scanResults.results)
                                                    .length
                                            }{" "}
                                            different checks
                                        </CardDescription>
                                    </div>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={runScan}
                                        disabled={scanning}
                                    >
                                        {scanning ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <RefreshCw className="w-4 h-4" />
                                        )}
                                        Rescan
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-center">
                                    <div
                                        className={`relative w-48 h-48 rounded-full bg-gradient-to-br ${getScoreBgColor(
                                            scanResults.percentage,
                                        )} p-1 shadow-lg`}
                                    >
                                        <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center">
                                            <div className="text-center">
                                                <div
                                                    className={`text-5xl font-bold ${getScoreColor(
                                                        scanResults.percentage,
                                                    )}`}
                                                >
                                                    {scanResults.percentage}
                                                </div>
                                                <div className="text-sm text-muted-foreground mt-1">
                                                    out of 100
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="text-center space-y-2">
                                    <Badge
                                        variant={
                                            scanResults.percentage >= 80
                                                ? "success"
                                                : scanResults.percentage >= 60
                                                  ? "warning"
                                                  : "destructive"
                                        }
                                        className="text-sm px-4 py-1"
                                    >
                                        {getScoreLabel(scanResults.percentage)}
                                    </Badge>
                                    <p className="text-sm text-muted-foreground">
                                        {scanResults.totalScore} /{" "}
                                        {scanResults.maxScore} points
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Legitimacy Score
                                        </span>
                                        <span className="font-medium">
                                            {scanResults.percentage}%
                                        </span>
                                    </div>
                                    <Progress
                                        value={scanResults.percentage}
                                        className="h-3"
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Individual Checks */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(scanResults.results).map(
                                ([key, result]) => (
                                    <Card
                                        key={key}
                                        className={`transition-all hover:shadow-md ${
                                            result.passed
                                                ? "border-green-200 dark:border-green-900"
                                                : "border-red-200 dark:border-red-900"
                                        }`}
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1">
                                                    <CardTitle className="text-base flex items-center gap-2">
                                                        {result.passed ? (
                                                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                        ) : (
                                                            <XCircle className="w-5 h-5 text-red-600" />
                                                        )}
                                                        {checkLabels[key] ||
                                                            key}
                                                    </CardTitle>
                                                    <CardDescription className="mt-1">
                                                        {result.message}
                                                    </CardDescription>
                                                </div>
                                                <Badge
                                                    variant={
                                                        result.passed
                                                            ? "success"
                                                            : "destructive"
                                                    }
                                                    className="shrink-0"
                                                >
                                                    {result.score}/10
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-0">
                                            <div className="space-y-1">
                                                {result.details.map(
                                                    (detail, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="text-xs text-muted-foreground flex items-start gap-2"
                                                        >
                                                            {detail.startsWith(
                                                                "-",
                                                            ) ? (
                                                                <>
                                                                    <span className="text-red-500 shrink-0">
                                                                        •
                                                                    </span>
                                                                    <span>
                                                                        {detail.substring(
                                                                            2,
                                                                        )}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span>
                                                                    {detail}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                            <div className="mt-3">
                                                <Progress
                                                    value={result.score * 10}
                                                    className="h-1.5"
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                ),
                            )}
                        </div>

                        {/* Info Card */}
                        <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5 text-blue-600" />
                                    About This Score
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="text-sm text-muted-foreground space-y-2">
                                <p>
                                    This tool detects common indicators of
                                    automated browsers, headless browsers, and
                                    virtual machines. A high score means your
                                    browser appears more legitimate and
                                    human-like.
                                </p>
                                <p>
                                    <strong>Note:</strong> Some privacy tools,
                                    browser extensions, or unusual
                                    configurations may lower your score even if
                                    you're using a normal browser.
                                </p>
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}

export default App;
