"use client"

import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ethers } from "ethers"
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract"
import { Navbar } from "@/components/navbar"
import { ArrowRight, Shield, FileText, Users, Lock, Zap, CheckCircle2, Briefcase } from "lucide-react"

export default function Home() {
  const { isConnected, connectWallet, account } = useWeb3()
  const [stats, setStats] = useState({ totalWills: 0, myWills: 0 })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isConnected && account) {
      fetchStats()
    }
  }, [isConnected, account])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

      const totalWills = await contract.willCounter()
      setStats({ totalWills: Number(totalWills), myWills: 0 })
    } catch (err) {
      console.error("Error fetching stats:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {!isConnected ? (
            <div className="space-y-16">
              {/* Hero Section */}
              <div className="text-center py-20 space-y-8">
                <div className="inline-block px-4 py-2 bg-primary/10 rounded-full border border-primary/20 backdrop-blur-sm">
                  <span className="text-sm font-semibold text-primary">Secure Your Legacy</span>
                </div>
                <div className="space-y-4">
                  <h1 className="text-6xl md:text-7xl font-bold tracking-tight text-balance">
                    Your Digital Will,
                    <br />
                    <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                      Secured Forever
                    </span>
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed text-balance">
                    Create, manage, and execute your digital will on the blockchain. Ensure your legacy reaches your
                    loved ones with complete transparency and security.
                  </p>
                </div>
                <Button
                  onClick={connectWallet}
                  size="lg"
                  className="gap-2 text-base h-14 px-10 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Connect Wallet to Get Started
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-8 hover:shadow-xl transition-all duration-300 border-border/50 hover:border-primary/30 group">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center mb-6 group-hover:from-primary/30 group-hover:to-primary/20 transition-all">
                    <FileText className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold mb-3">Create Wills</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Create comprehensive digital wills with beneficiaries, assets, and verification requirements in
                    minutes.
                  </p>
                </Card>

                <Card className="p-8 hover:shadow-xl transition-all duration-300 border-border/50 hover:border-secondary/30 group">
                  <div className="w-14 h-14 bg-gradient-to-br from-secondary/20 to-secondary/10 rounded-xl flex items-center justify-center mb-6 group-hover:from-secondary/30 group-hover:to-secondary/20 transition-all">
                    <Shield className="w-7 h-7 text-secondary" />
                  </div>
                  <h3 className="text-lg font-bold mb-3">Secure Verification</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Multiple trusted verifiers confirm your passing with a 7-day timelock for maximum security and peace
                    of mind.
                  </p>
                </Card>

                <Card className="p-8 hover:shadow-xl transition-all duration-300 border-border/50 hover:border-accent/30 group">
                  <div className="w-14 h-14 bg-gradient-to-br from-accent/20 to-accent/10 rounded-xl flex items-center justify-center mb-6 group-hover:from-accent/30 group-hover:to-accent/20 transition-all">
                    <Zap className="w-7 h-7 text-accent" />
                  </div>
                  <h3 className="text-lg font-bold mb-3">Auto Execution</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Automatic execution and distribution to beneficiaries after verification period completes.
                  </p>
                </Card>
              </div>

              {/* How It Works */}
              <Card className="p-12 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5 border-primary/20">
                <h2 className="text-3xl font-bold mb-12 text-center">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  {[
                    { num: "1", title: "Create", desc: "Set up your will", icon: FileText },
                    { num: "2", title: "Add Verifiers", desc: "Choose trusted verifiers", icon: Users },
                    { num: "3", title: "List Assets", desc: "Add your assets", icon: Briefcase },
                    { num: "4", title: "Verify", desc: "Verifiers confirm", icon: CheckCircle2 },
                    { num: "5", title: "Execute", desc: "Auto distribute", icon: Zap },
                  ].map((step, i) => (
                    <div key={i} className="text-center">
                      <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold mx-auto mb-4 shadow-md">
                        {step.num}
                      </div>
                      <p className="font-semibold text-sm mb-1">{step.title}</p>
                      <p className="text-xs text-muted-foreground">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Welcome Section */}
              <div className="space-y-2">
                <h1 className="text-4xl font-bold">Welcome Back</h1>
                <p className="text-muted-foreground text-lg">Manage your digital legacy and wills</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-8 border-border/50 hover:shadow-lg transition-all duration-300 hover:border-primary/30 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Total Wills</p>
                      <p className="text-4xl font-bold group-hover:text-primary transition-colors">
                        {stats.totalWills}
                      </p>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center group-hover:from-primary/30 group-hover:to-primary/20 transition-all">
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                </Card>

                <Card className="p-8 border-border/50 hover:shadow-lg transition-all duration-300 hover:border-secondary/30 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">My Active Wills</p>
                      <p className="text-4xl font-bold group-hover:text-secondary transition-colors">{stats.myWills}</p>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-secondary/20 to-secondary/10 rounded-xl flex items-center justify-center group-hover:from-secondary/30 group-hover:to-secondary/20 transition-all">
                      <Users className="w-8 h-8 text-secondary" />
                    </div>
                  </div>
                </Card>

                <Card className="p-8 border-border/50 hover:shadow-lg transition-all duration-300 hover:border-accent/30 group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Status</p>
                      <p className="text-4xl font-bold text-green-600 group-hover:text-green-700 transition-colors">
                        Active
                      </p>
                    </div>
                    <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-900/20 rounded-xl flex items-center justify-center group-hover:shadow-lg transition-all">
                      <Lock className="w-8 h-8 text-green-600" />
                    </div>
                  </div>
                </Card>
              </div>

              {/* Action Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
                <Card className="p-10 border-border/50 hover:shadow-xl transition-all duration-300 hover:border-primary/50 group bg-gradient-to-br from-primary/5 to-transparent">
                  <div className="space-y-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-primary/30 to-primary/20 rounded-xl flex items-center justify-center group-hover:from-primary/40 group-hover:to-primary/30 transition-all">
                      <FileText className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold mb-3">Create a New Will</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Start creating your digital will with beneficiaries, assets, and trusted verifiers. Secure your
                        legacy today.
                      </p>
                    </div>
                    <Link href="/create-will" className="inline-block">
                      <Button className="gap-2 font-semibold shadow-md hover:shadow-lg transition-all">
                        Create Will
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>

                <Card className="p-10 border-border/50 hover:shadow-xl transition-all duration-300 hover:border-secondary/50 group bg-gradient-to-br from-secondary/5 to-transparent">
                  <div className="space-y-6">
                    <div className="w-14 h-14 bg-gradient-to-br from-secondary/30 to-secondary/20 rounded-xl flex items-center justify-center group-hover:from-secondary/40 group-hover:to-secondary/30 transition-all">
                      <Users className="w-7 h-7 text-secondary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold mb-3">View My Wills</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        Manage and view all your created wills with detailed information, status, and beneficiary
                        details.
                      </p>
                    </div>
                    <Link href="/my-wills" className="inline-block">
                      <Button
                        variant="outline"
                        className="gap-2 font-semibold border-border/50 hover:bg-muted bg-transparent shadow-sm hover:shadow-md transition-all"
                      >
                        View Wills
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
