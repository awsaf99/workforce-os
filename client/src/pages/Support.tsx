import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MessageCircle, Mail, Phone, ExternalLink, HelpCircle, Book, Video, Zap } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

const faqs = [
  {
    question: "How do I add a new employee?",
    answer: "Go to the Employees page and click 'Add Employee'. The system will automatically create a user account and email them their credentials.",
    category: "Onboarding"
  },
  {
    question: "Can I customize the company theme?",
    answer: "Yes, admins can update the primary color and logo in the Organization settings page.",
    category: "Customization"
  },
  {
    question: "How does the payroll integration work?",
    answer: "Workforce Pro integrates with Stripe for automated billing and payroll simulation based on attendance data.",
    category: "Payroll"
  },
  {
    question: "How do I reset my password?",
    answer: "You can change your password in the Security tab of your Profile page. If you've lost access, contact your organization admin.",
    category: "Security"
  }
];

export default function Support() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-12 pb-20">
        {/* Hero Section */}
        <section className="relative py-12 text-center space-y-4 overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-accent/10 to-transparent pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 space-y-4"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold">How can we help?</h1>
            <p className="text-slate-400 max-w-2xl mx-auto px-4">
              Everything you need to master Workforce Pro. Search our help docs or reach out to our team of experts.
            </p>
            <div className="max-w-xl mx-auto px-4 pt-4">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Search articles, guides, and FAQs..."
                  className="w-full h-14 pl-12 bg-white/10 border-white/20 text-white placeholder:text-slate-500 rounded-2xl focus:ring-primary focus:bg-white/20 transition-all text-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* Quick Help Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card hover:scale-[1.02] transition-transform duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
                <Book className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Knowledge Base</CardTitle>
              <CardDescription>Detailed guides and documentation for every feature.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between hover:bg-primary/5 text-primary">
                Browse Docs <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card hover:scale-[1.02] transition-transform duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center mb-2">
                <Video className="w-6 h-6 text-accent" />
              </div>
              <CardTitle>Video Tutorials</CardTitle>
              <CardDescription>Visual walk-throughs to get you up and running fast.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between hover:bg-accent/5 text-accent">
                Watch Videos <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card hover:scale-[1.02] transition-transform duration-300">
            <CardHeader>
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center mb-2">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle>What's New?</CardTitle>
              <CardDescription>Stay updated with our latest feature releases.</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="ghost" className="w-full justify-between hover:bg-green-500/5 text-green-600">
                View Changelog <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQs */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Frequently Asked Questions</h2>
            <Button variant="link" className="text-primary font-semibold">View All</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-border hover:border-primary/50 transition-colors h-full">
                    <CardHeader>
                      <div className="inline-block px-2 py-0.5 rounded-full bg-secondary text-[10px] font-bold uppercase tracking-wider text-muted-foreground w-fit mb-2">
                        {faq.category}
                      </div>
                      <CardTitle className="text-lg">{faq.question}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            ) : (
              <div className="col-span-2 text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-2xl">
                No FAQs found matching your search. Try different keywords.
              </div>
            )}
          </div>
        </section>

        {/* Contact Support */}
        <section className="bg-gradient-to-br from-slate-50 to-white border border-border rounded-3xl p-8 md:p-12 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl font-display font-bold">Still Need Help?</h2>
              <p className="text-muted-foreground text-lg">
                Our support team is available 24/7 to help you with any technical or account-related issues.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Button className="h-12 px-8 rounded-xl shadow-lg shadow-primary/20 gap-2">
                  <MessageCircle className="w-5 h-5" /> Chat with Us
                </Button>
                <Button variant="outline" className="h-12 px-8 rounded-xl gap-2">
                  <Mail className="w-5 h-5" /> Email Support
                </Button>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div className="p-6 bg-white rounded-2xl border border-border shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-orange-100/50">
                  <Phone className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone Support</p>
                  <p className="font-bold">+1 (555) 000-0000</p>
                </div>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-border shadow-sm flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100/50">
                  <HelpCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Availability</p>
                  <p className="font-bold">24/7 Support</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
