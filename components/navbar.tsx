"use client"

import Link from "next/link"
import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { FileText, LogOut, Menu, X } from "lucide-react"
import { useState } from "react"

export function Navbar() {
  const { account, isConnected, connectWallet, disconnectWallet } = useWeb3()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const truncateAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`

  return (
    <nav className="border-b border-border/50 bg-card/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 font-bold text-lg hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-bold text-lg hidden sm:inline">
              LegacyChain
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {isConnected && (
              <div className="flex gap-1">
                <Link href="/my-wills">
                  <Button variant="ghost" className="hover:bg-muted/50 font-medium">
                    My Wills
                  </Button>
                </Link>
                <Link href="/verify">
                  <Button variant="ghost" className="hover:bg-muted/50 font-medium">
                    Verify
                  </Button>
                </Link>
              </div>
            )}

            {isConnected ? (
              <div className="flex items-center gap-4 pl-8 border-l border-border/50">
                <div className="text-sm font-semibold text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg">
                  {truncateAddress(account!)}
                </div>
                <Button
                  onClick={disconnectWallet}
                  variant="outline"
                  size="sm"
                  className="gap-2 bg-transparent hover:bg-destructive/10 hover:text-destructive border-border/50"
                >
                  <LogOut className="w-4 h-4" />
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectWallet}
                size="sm"
                className="gap-2 font-semibold shadow-md hover:shadow-lg transition-all"
              >
                Connect Wallet
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2 border-t border-border/50 pt-4">
            {isConnected && (
              <>
                <Link href="/my-wills" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start hover:bg-muted/50">
                    My Wills
                  </Button>
                </Link>
                <Link href="/verify" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start hover:bg-muted/50">
                    Verify
                  </Button>
                </Link>
              </>
            )}
            {isConnected ? (
              <>
                <div className="text-sm font-semibold text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
                  {truncateAddress(account!)}
                </div>
                <Button
                  onClick={() => {
                    disconnectWallet()
                    setMobileMenuOpen(false)
                  }}
                  variant="outline"
                  className="w-full gap-2 bg-transparent hover:bg-destructive/10 hover:text-destructive border-border/50"
                >
                  <LogOut className="w-4 h-4" />
                  Disconnect
                </Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  connectWallet()
                  setMobileMenuOpen(false)
                }}
                className="w-full gap-2 font-semibold"
              >
                Connect Wallet
              </Button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
