import { Layout } from "@/components/Layout";
import { useSettings, useUpdateSetting } from "@/hooks/use-settings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

export default function Settings() {
  const { user } = useAuth();
  const { data: settings, isLoading } = useSettings();
  const updateMutation = useUpdateSetting();

  // Helper to find setting value safely
  const getSetting = (key: string, defaultVal: any) => {
    const s = settings?.find(s => s.key === key);
    return s ? s.value : defaultVal;
  };

  // Local state for immediate feedback, though ideally we'd use form library
  // For simplicity in this generated code, we'll just show structure
  
  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-3xl font-display font-bold">Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your business preferences.</p>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
          </TabsList>

          <div className="mt-6">
            {/* General Settings */}
            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Business Profile</CardTitle>
                  <CardDescription>How your business appears to customers.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Business Name</Label>
                    <Input defaultValue={user?.businessName} disabled />
                    <p className="text-xs text-muted-foreground">Contact support to change business name.</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Email</Label>
                    <Input defaultValue={user?.email} disabled />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* WhatsApp Settings */}
            <TabsContent value="whatsapp" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>WhatsApp Integration</CardTitle>
                  <CardDescription>Manage your WhatsApp Business API connection.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                     <div className="space-y-0.5">
                       <Label className="text-base">Enable Integration</Label>
                       <p className="text-sm text-muted-foreground">Receive and send messages via CRM</p>
                     </div>
                     <Switch defaultChecked={true} />
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label>Phone Number ID</Label>
                    <Input placeholder="Enter your WhatsApp Phone ID" />
                  </div>
                  <div className="space-y-2">
                    <Label>Access Token</Label>
                    <Input type="password" placeholder="••••••••••••••••" />
                  </div>
                  <Button>Save Credentials</Button>
                </CardContent>
              </Card>
            </TabsContent>
            
            {/* Payment Settings */}
            <TabsContent value="payments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>Configure accepted payment types.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                   <div className="space-y-4">
                      <div className="flex items-center justify-between border p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                           <div className="h-8 w-12 bg-green-600 rounded flex items-center justify-center text-white font-bold text-xs">MPESA</div>
                           <span className="font-medium">M-Pesa Integration</span>
                        </div>
                        <Switch defaultChecked={true} />
                      </div>
                      
                      <div className="space-y-2 pl-2 border-l-2 border-muted ml-6">
                         <Label>Paybill / Till Number</Label>
                         <Input className="max-w-xs" placeholder="123456" />
                      </div>
                   </div>
                   <Button>Update Payment Settings</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="staff">
               <Card>
                  <CardHeader>
                     <CardTitle>Staff Management</CardTitle>
                     <CardDescription>Manage who has access to this dashboard.</CardDescription>
                  </CardHeader>
                  <CardContent>
                     <p className="text-sm text-muted-foreground italic">Staff management features coming soon in v1.1</p>
                  </CardContent>
               </Card>
            </TabsContent>

          </div>
        </Tabs>
      </div>
    </Layout>
  );
}
