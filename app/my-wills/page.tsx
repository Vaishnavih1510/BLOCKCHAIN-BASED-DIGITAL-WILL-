"use client"

import { useWeb3 } from "@/lib/web3-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { useEffect, useState } from "react"
import { ethers } from "ethers"
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "@/lib/contract"
import Link from "next/link"

interface Will {
  id: string
  ownerName: string
  status: number
  verificationCount: number
  requiredVerifications: number
  createdAt: number
}

const STATUS_NAMES = ["Active", "Pending", "Executed", "Cancelled"]
const STATUS_COLORS = [
  "bg-green-100 text-green-800",
  "bg-yellow-100 text-yellow-800",
  "bg-blue-100 text-blue-800",
  "bg-gray-100 text-gray-800",
]

export default function MyWills() {
  const { isConnected, account } = useWeb3()
  const [wills, setWills] = useState<Will[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isConnected && account) {
      fetchWills()
    }
  }, [isConnected, account])

  const fetchWills = async () => {
    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider((window as any).ethereum)
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)

      const totalWills = await contract.willCounter()
      const userWills: Will[] = []

      for (let i = 0; i < Number(totalWills); i++) {
        const willInfo = await contract.getWillInfo(i)
        if (willInfo.owner.toLowerCase() === account?.toLowerCase()) {
          userWills.push({
            id: String(i),
            ownerName: willInfo.ownerName,
            status: willInfo.status,
            verificationCount: Number(willInfo.verificationCount),
            requiredVerifications: Number(willInfo.requiredVerifications),
            createdAt: Number(willInfo.createdAt),
          })
        }
      }

      setWills(userWills)
    } catch (err) {
      console.error("Error fetching wills:", err)
    } finally {
      setLoading(false)
    }
  }

  if (!isConnected) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-lg mb-4">Please connect your wallet</p>
          </Card>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">My Wills</h1>
            <Link href="/create-will">
              <Button>Create New Will</Button>
            </Link>
          </div>

          {loading ? (
            <Card className="p-8 text-center">Loading...</Card>
          ) : wills.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No wills created yet</p>
              <Link href="/create-will">
                <Button>Create Your First Will</Button>
              </Link>
            </Card>
          ) : (
            <div className="grid gap-4">
              {wills.map((will) => (
                <Link key={will.id} href={`/will/${will.id}`}>
                  <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-bold">{will.ownerName}</h3>
                        <p className="text-sm text-muted-foreground">Will ID: {will.id}</p>
                        <p className="text-sm text-muted-foreground">
                          Created: {new Date(will.createdAt * 1000).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Verifications</div>
                          <div className="text-lg font-bold">
                            {will.verificationCount}/{will.requiredVerifications}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[will.status]}`}>
                          {STATUS_NAMES[will.status]}
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
