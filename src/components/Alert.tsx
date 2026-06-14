import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

type AlertVariant = 'info' | 'success' | 'error' | 'warning';

const VARIANT_STYLES: Record<AlertVariant, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800/50 dark:bg-blue-900/20 dark:text-blue-300',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-900/20 dark:text-emerald-300',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-300',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-300',
};

const VARIANT_ICONS: Record<AlertVariant, React.ReactNode> = {
  info: <Info className="h-4 w-4 shrink-0" />,
  success: <CheckCircle2 className="h-4 w-4 shrink-0" />,
  error: <AlertCircle className="h-4 w-4 shrink-0" />,
  warning: <TriangleAlert className="h-4 w-4 shrink-0" />,
};

export function Alert({
  variant = 'info',
  title,
  children,
}: {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${VARIANT_STYLES[variant]}`}>
      <div className="mt-0.5">{VARIANT_ICONS[variant]}</div>
      <div className="min-w-0 flex-1">
        {title && <p className="mb-1 font-semibold">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
}
