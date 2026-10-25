import BrandMark from "@/components/BrandMark";

export default function AppLoading({ label = "Loading your workspace" }: { label?: string }) {
    return (
        <div className="inzly-app-loading" role="status" aria-live="polite" aria-label={label}>
            <BrandMark />
            <span className="inzly-app-loading__pulse" aria-hidden="true" />
            <span className="sr-only">{label}</span>
        </div>
    );
}
