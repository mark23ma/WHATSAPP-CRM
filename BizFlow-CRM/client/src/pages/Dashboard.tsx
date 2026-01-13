import { useDashboardStats } from "@/hooks/use-dashboard";
import { StatCard } from "@/components/StatCard";
import { MessageSquare, Users, Wallet, AlertCircle, Loader2 } from "lucide-react";
import { Layout } from "@/components/Layout";

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  // Fallback defaults if API fails or returns null
  const data = stats || {
    conversationsToday: 0,
    newCustomersToday: 0,
    paidCustomersToday: 0,
    pendingPaymentsCount: 0,
    revenueToday: 0,
    revenueMonth: 0,
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount / 100);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Dashboard Overview</h1>
            <p className="text-muted-foreground mt-1">Here's what's happening in your business today.</p>
          </div>
          <div className="flex gap-3">
             {/* Quick Actions could go here */}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Today's Revenue"
            value={formatCurrency(data.revenueToday)}
            icon={Wallet}
            trend="+12%"
            trendUp={true}
            delay={0}
            className="border-primary/20 bg-primary/5"
          />
          <StatCard
            title="New Customers"
            value={data.newCustomersToday}
            icon={Users}
            delay={100}
          />
          <StatCard
            title="Active Conversations"
            value={data.conversationsToday}
            icon={MessageSquare}
            delay={200}
          />
          <StatCard
            title="Pending Payments"
            value={data.pendingPaymentsCount}
            icon={AlertCircle}
            delay={300}
            className="border-accent/30 bg-accent/5"
          />
        </div>

        {/* Secondary Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-card rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="text-lg font-bold font-display mb-4">Monthly Performance</h3>
            <div className="flex items-end gap-2 mb-2">
               <span className="text-4xl font-bold text-foreground">{formatCurrency(data.revenueMonth)}</span>
               <span className="text-muted-foreground mb-1">total revenue</span>
            </div>
            {/* Simple placeholder for a chart */}
            <div className="h-64 mt-6 flex items-end justify-between gap-2 opacity-50">
               {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 95, 80].map((h, i) => (
                 <div key={i} className="w-full bg-primary/20 rounded-t-sm hover:bg-primary/40 transition-colors" style={{ height: `${h}%` }} />
               ))}
            </div>
          </div>

          <div className="bg-card rounded-2xl p-6 border border-border shadow-sm">
            <h3 className="text-lg font-bold font-display mb-4">Priority Actions</h3>
            <div className="space-y-4">
              {data.pendingPaymentsCount > 0 ? (
                <div className="p-4 rounded-xl bg-accent/10 border border-accent/20 flex gap-3">
                  <AlertCircle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <div>
                     <h4 className="font-semibold text-accent-foreground text-sm">Follow up Payments</h4>
                     <p className="text-xs text-muted-foreground mt-1">
                       You have {data.pendingPaymentsCount} pending payments requiring attention.
                     </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex gap-3">
                  <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[10px]">✓</div>
                  <div>
                     <h4 className="font-semibold text-emerald-900 text-sm">All Clear</h4>
                     <p className="text-xs text-emerald-700 mt-1">
                       No urgent payment issues today.
                     </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
