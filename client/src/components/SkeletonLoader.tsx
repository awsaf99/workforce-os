import { Skeleton } from "@/components/ui/skeleton";

export function TableSkeleton({ rows = 5, columns = 5 }: { rows?: number, columns?: number }) {
  return (
    <div className="w-full space-y-4">
      <div className="flex gap-4 mb-8">
        {[...Array(columns)].map((_, i) => (
          <Skeleton key={i} className="h-10 flex-1 rounded-xl" />
        ))}
      </div>
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex gap-4">
          {[...Array(columns)].map((_, j) => (
            <Skeleton key={j} className="h-12 flex-1 rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="glass-card p-6 rounded-3xl premium-border space-y-4">
          <div className="flex justify-between">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-4 pt-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function KanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <Skeleton className="h-5 w-24 rounded-lg" />
            <Skeleton className="h-5 w-5 rounded-full" />
          </div>
          <div className="flex flex-col gap-3 min-h-[400px] bg-accent/5 p-2 rounded-2xl border border-dashed border-border/50">
            {[...Array(3)].map((_, j) => (
              <div key={j} className="bg-card p-4 rounded-xl border border-border/50 space-y-3">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-10 w-full rounded" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-12 rounded" />
                  <Skeleton className="h-6 w-6 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
