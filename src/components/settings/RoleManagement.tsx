import { useState, useEffect } from 'react';
import { Shield, Lock, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { settingsService, Permission, permissionGroups, defaultRolePermissions } from '@/lib/settings';
import { auth } from '@/lib/auth';

const roleDescriptions: Record<string, string> = {
  admin: 'Full system access - all permissions enabled',
  accountant: 'Finance operations - invoicing, expenses, payroll',
  manager: 'Limited access - view-only for some modules',
  field_user: 'Minimal access - basic expense entry',
};

const RoleManagement = () => {
  const { toast } = useToast();
  const [rolePermissions, setRolePermissions] = useState<Record<string, Permission[]>>({});
  const [editingRole, setEditingRole] = useState<string | null>(null);
  const [tempPermissions, setTempPermissions] = useState<Permission[]>([]);

  useEffect(() => {
    setRolePermissions(settingsService.getRolePermissions());
  }, []);

  const handleEditRole = (role: string) => {
    setEditingRole(role);
    setTempPermissions([...(rolePermissions[role] || [])]);
  };

  const handleTogglePermission = (permission: Permission) => {
    if (tempPermissions.includes(permission)) {
      setTempPermissions(tempPermissions.filter(p => p !== permission));
    } else {
      setTempPermissions([...tempPermissions, permission]);
    }
  };

  const handleSavePermissions = () => {
    if (!editingRole) return;
    
    settingsService.saveRolePermissions(editingRole, tempPermissions);
    setRolePermissions({
      ...rolePermissions,
      [editingRole]: tempPermissions,
    });
    setEditingRole(null);
    
    toast({
      title: 'Permissions Updated',
      description: `${auth.getRoleLabel(editingRole as any)} permissions have been saved.`,
    });
  };

  const roles = Object.keys(defaultRolePermissions);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Role & Permission Management
          </CardTitle>
          <CardDescription>
            Control what functions each role can access
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => (
                  <TableRow key={role}>
                    <TableCell className="font-medium capitalize">
                      {auth.getRoleLabel(role as any)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {roleDescriptions[role]}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {rolePermissions[role]?.length || 0} permissions
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {role === 'admin' ? (
                        <Button variant="ghost" size="sm" disabled>
                          <Lock className="h-4 w-4 mr-2" />
                          Locked
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditRole(role)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Permissions Dialog */}
      <Dialog open={!!editingRole} onOpenChange={() => setEditingRole(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Edit Permissions: {editingRole ? auth.getRoleLabel(editingRole as any) : ''}
            </DialogTitle>
            <DialogDescription>
              Toggle permissions for this role. Changes will affect all users with this role.
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-6">
              {permissionGroups.map((group) => (
                <div key={group.name}>
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    {group.name}
                  </h4>
                  <div className="space-y-2 pl-4">
                    {group.permissions.map((perm) => (
                      <div key={perm.key} className="flex items-center space-x-2">
                        <Checkbox
                          id={perm.key}
                          checked={tempPermissions.includes(perm.key as Permission)}
                          onCheckedChange={() => handleTogglePermission(perm.key as Permission)}
                        />
                        <label
                          htmlFor={perm.key}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {perm.label}
                        </label>
                      </div>
                    ))}
                  </div>
                  <Separator className="mt-4" />
                </div>
              ))}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingRole(null)}>
              Cancel
            </Button>
            <Button onClick={handleSavePermissions}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RoleManagement;
