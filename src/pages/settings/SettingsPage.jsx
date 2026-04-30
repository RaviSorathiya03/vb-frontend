"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { User, MessageSquare, Settings, Bell, Shield, CreditCard } from "lucide-react"
import ProfileSettings from "@/components/settings/profileSettings"
import WhatsAppIntegration from "@/components/settings/whatsAppIntehration"

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile")

  return (
    <div className="space-y-2">
      <div className=" rounded-lg border shadow-sm">
        <Tabs defaultValue="profile" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="border-b">
            <div className="px-4">
              <TabsList className="h-14 w-full justify-start gap-2 bg-transparent">
                <TabsTrigger
                  value="profile"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-3 h-14"
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </TabsTrigger>
                <TabsTrigger
                  value="whatsapp"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-3 h-14"
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  WhatsApp
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-3 h-14"
                  disabled
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-3 h-14"
                  disabled
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Security
                </TabsTrigger>
                <TabsTrigger
                  value="billing"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-4 py-3 h-14"
                  disabled
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Billing
                </TabsTrigger>
              </TabsList>
            </div>
          </div>
          <div className="p-6">
            <TabsContent value="profile" className="mt-0 space-y-6">
              <ProfileSettings/>
            </TabsContent>
            <TabsContent value="whatsapp" className="mt-0">
              <WhatsAppIntegration />
            </TabsContent>
            <TabsContent value="notifications" className="mt-0">
              <Card>
                <div className="h-40 flex items-center justify-center">
                  <p className="text-muted-foreground">Notification settings coming soon</p>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="security" className="mt-0">
              <Card>
                <div className="h-40 flex items-center justify-center">
                  <p className="text-muted-foreground">Security settings coming soon</p>
                </div>
              </Card>
            </TabsContent>
            <TabsContent value="billing" className="mt-0">
              <Card>
                <div className="h-40 flex items-center justify-center">
                  <p className="text-muted-foreground">Billing settings coming soon</p>
                </div>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  )
}
