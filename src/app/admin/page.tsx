'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InventoryPage from "@/app/inventory/page";
import ReportsPage from "@/app/reports/page";
import UserManagement from "@/app/admin/users/page";

export default function AdminDashboard() {
    return (
        <Tabs defaultValue="users" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="users">User Management</TabsTrigger>
                <TabsTrigger value="inventory">Inventory</TabsTrigger>
                <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            <TabsContent value="users">
                <UserManagement />
            </TabsContent>
            <TabsContent value="inventory">
                <InventoryPage />
            </TabsContent>
            <TabsContent value="reports">
                <ReportsPage />
            </TabsContent>
        </Tabs>
    )
}
