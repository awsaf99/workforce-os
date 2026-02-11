import { Layout } from "@/components/Layout";
import { usePayroll } from "@/hooks/use-payroll";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DollarSign, Download, Calendar, Users, TrendingUp, AlertCircle, FileText, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Payroll() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const { payslips, generatePayslip } = usePayroll();
  const currentPayslips = payslips(month, year);

  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-bold text-slate-900">Payroll Management</h1>
            <p className="text-muted-foreground">Manage employee salaries and generate payslips</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex gap-2 p-1.5 bg-slate-100/50 rounded-2xl border border-slate-200/60 transition-all hover:bg-slate-100/80">
                <select 
                   className="bg-transparent text-[11px] font-black uppercase tracking-wider px-3 py-2 outline-none border-none rounded-xl hover:bg-white cursor-pointer transition-all"
                   value={month}
                   onChange={(e) => setMonth(parseInt(e.target.value))}
                >
                  {months.map((m, i) => <option key={m} value={i + 1} className="bg-white">{m}</option>)}
                </select>
                <div className="w-px h-4 bg-slate-200 self-center" />
                <select 
                   className="bg-transparent text-[11px] font-black uppercase tracking-wider px-3 py-2 outline-none border-none rounded-xl hover:bg-white cursor-pointer transition-all"
                   value={year}
                   onChange={(e) => setYear(parseInt(e.target.value))}
                >
                  {[2024, 2025, 2026].map(y => <option key={y} value={y} className="bg-white">{y}</option>)}
                </select>
             </div>
             <Button className="gap-2 h-11 px-6 rounded-xl shadow-lg shadow-emerald-500/20 bg-emerald-500 hover:bg-emerald-600 transition-all active:scale-95 font-bold text-sm">
                <CheckCircle2 className="h-4 w-4" /> Finalize Payroll
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
           <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                 <DollarSign className="w-5 h-5 text-primary" />
                 <span className="text-[10px] uppercase font-black tracking-[0.2em]">Total Payout</span>
              </div>
              <p className="text-4xl font-bold font-display text-slate-900 tracking-tight">${currentPayslips.data?.reduce((acc: any, p: any) => acc + p.netAmount, 0).toLocaleString() || '0'}</p>
              <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
                 <div className="p-1 rounded-full bg-emerald-50">
                    <TrendingUp className="w-3.5 h-3.5" />
                 </div>
                 +12% from last month
              </div>
           </div>

           <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                 <Users className="w-5 h-5 text-indigo-500" />
                 <span className="text-[10px] uppercase font-black tracking-[0.2em]">Positions</span>
              </div>
              <p className="text-4xl font-bold font-display text-slate-900 tracking-tight">{currentPayslips.data?.length || 0}</p>
              <p className="text-[10px] font-black uppercase text-slate-400 mt-4 tracking-wider">Employees covered</p>
           </div>

           <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm transition-all hover:shadow-md col-span-2">
              <div className="flex items-center gap-3 text-slate-400 mb-4">
                 <AlertCircle className="w-5 h-5 text-orange-500" />
                 <span className="text-[10px] uppercase font-black tracking-[0.2em]">Action Required</span>
              </div>
              <div className="flex items-center gap-6">
                 <div className="flex-1 p-5 rounded-3xl bg-orange-500/5 border border-orange-500/10 group hover:bg-orange-500/10 transition-colors">
                    <p className="text-xl font-bold font-display text-orange-600">12 Pending</p>
                    <p className="text-[10px] font-black uppercase tracking-wider text-orange-500/60 mt-1">Salary structures</p>
                 </div>
                 <div className="flex-1 p-5 rounded-3xl bg-primary/5 border border-primary/10 group hover:bg-primary/10 transition-colors">
                    <p className="text-xl font-bold font-display text-primary">8 Drafts</p>
                    <p className="text-[10px] font-black uppercase tracking-wider text-primary/60 mt-1">Need review</p>
                 </div>
              </div>
           </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden mt-8 transition-all hover:shadow-2xl hover:shadow-slate-200/30">
           <div className="px-8 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
              <div className="space-y-1">
                 <h3 className="text-xl font-bold font-display text-slate-900">Employee Payslips</h3>
                 <p className="text-xs text-slate-400 uppercase font-black tracking-widest">Full Disbursement Records</p>
              </div>
              <Button variant="ghost" size="sm" className="gap-2 h-10 px-4 text-xs font-bold uppercase tracking-wider border border-slate-200 hover:bg-white hover:border-slate-300 rounded-xl transition-all">
                 <Download className="w-4 h-4 text-primary" /> Export Data
              </Button>
           </div>
           <Table>
              <TableHeader className="bg-slate-50/50">
                 <TableRow className="border-slate-100 hover:bg-transparent">
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14">Personal Identity</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14">Gross Earnings</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14">Total Deductions</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14">Net Settlement</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14">Status</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-8 h-14 text-right">Actions</TableHead>
                 </TableRow>
              </TableHeader>
              <TableBody>
                 {currentPayslips.data?.map((payslip: any) => (
                   <TableRow key={payslip._id} className="border-slate-100 hover:bg-slate-50/50 transition-colors group">
                      <TableCell className="px-8 py-5">
                         <div className="flex items-center gap-4">
                            <div className="w-11 h-11 rounded-2xl bg-slate-900 flex items-center justify-center font-bold text-sm text-white shadow-lg overflow-hidden transition-transform group-hover:scale-105">
                               {payslip.employeeId?.firstName[0]}{payslip.employeeId?.lastName[0]}
                            </div>
                            <div className="space-y-0.5">
                               <p className="text-sm font-bold text-slate-900">{payslip.employeeId?.firstName} {payslip.employeeId?.lastName}</p>
                               <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">{payslip.employeeId?.designation}</p>
                            </div>
                         </div>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                         <p className="text-xs font-bold text-slate-600">${payslip.earnings.reduce((acc: any, e: any) => acc + e.amount, 0).toLocaleString()}</p>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                         <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 w-fit">
                            <p className="text-[10px] font-bold text-red-600">-${payslip.deductions.reduce((acc: any, d: any) => acc + d.amount, 0).toLocaleString()}</p>
                         </div>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                         <p className="text-sm font-black text-primary font-display tracking-tight">${payslip.netAmount.toLocaleString()}</p>
                      </TableCell>
                      <TableCell className="px-8 py-5">
                         <Badge variant="outline" className={cn("text-[9px] uppercase font-black py-1 px-3 border-transparent rounded-full", {
                            "bg-orange-50 text-orange-600": payslip.status === "draft",
                            "bg-primary/5 text-primary": payslip.status === "published",
                            "bg-emerald-50 text-emerald-600": payslip.status === "paid"
                         })}>
                            {payslip.status}
                         </Badge>
                      </TableCell>
                      <TableCell className="px-8 py-5 text-right">
                         <Button variant="ghost" size="sm" className="h-10 w-10 p-0 hover:bg-white hover:border-slate-200 border border-transparent rounded-xl shadow-sm transition-all group-hover:border-slate-100">
                            <FileText className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                         </Button>
                      </TableCell>
                   </TableRow>
                 ))}
                 {currentPayslips.data?.length === 0 && (
                   <TableRow>
                      <TableCell colSpan={6} className="p-16 text-center">
                         <div className="max-w-[240px] mx-auto space-y-4 py-8">
                            <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mx-auto shadow-inner">
                               <FileText className="w-8 h-8 text-slate-200" />
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">No records found</p>
                            <p className="text-xs text-slate-400 leading-relaxed">No payslips have been generated for this specific period yet.</p>
                         </div>
                      </TableCell>
                   </TableRow>
                 )}
              </TableBody>
           </Table>
        </div>
      </div>
    </Layout>
  );
}
