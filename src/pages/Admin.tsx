
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, isLoggedIn, isAuthInitialized, refreshSubscriptionData } = useAuth();
  const [userIdToModify, setUserIdToModify] = useState('');
  const [selectedTier, setSelectedTier] = useState<'free' | 'premium'>('free');
  const [users, setUsers] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);

  // Only admin users should have access to this page
  useEffect(() => {
    if (isAuthInitialized && (!isLoggedIn || user?.email !== 'admin@canadiancheck.com')) {
      navigate('/app');
      toast({
        title: "Access Denied",
        description: "You don't have permission to access the admin page.",
        variant: "destructive",
      });
    }
  }, [isLoggedIn, isAuthInitialized, user, navigate, toast]);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      if (!isLoggedIn || user?.email !== 'admin@canadiancheck.com') return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('user_subscriptions')
          .select('user_id, tier, searches_remaining')
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        setUsers(data || []);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({
          title: "Error",
          description: "Failed to load users",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    
    if (isAuthInitialized && isLoggedIn) {
      fetchUsers();
    }
  }, [isLoggedIn, isAuthInitialized, user?.email, toast]);

  const handleChangeTier = async () => {
    if (!userIdToModify) {
      toast({
        title: "Error",
        description: "Please enter a user ID",
        variant: "destructive",
      });
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_subscriptions')
        .update({ 
          tier: selectedTier,
          searches_remaining: selectedTier === 'premium' ? 999 : 10 
        })
        .eq('user_id', userIdToModify);
        
      if (error) throw error;
      
      toast({
        title: "Success",
        description: `User ${userIdToModify} updated to ${selectedTier} tier`,
      });
      
      // Refresh user list
      const { data: updatedUsers } = await supabase
        .from('user_subscriptions')
        .select('user_id, tier, searches_remaining')
        .order('created_at', { ascending: false });
        
      setUsers(updatedUsers || []);
      
      // If changing the current user, refresh their subscription data
      if (userIdToModify === user?.id) {
        await refreshSubscriptionData();
      }
    } catch (error) {
      console.error('Error updating user tier:', error);
      toast({
        title: "Error",
        description: "Failed to update user tier",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthInitialized) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isLoggedIn || user?.email !== 'admin@canadiancheck.com') {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-canada-light">
      <Header />
      
      <main className="container mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
        
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage User Subscriptions</CardTitle>
              <CardDescription>Change user tier manually</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="userId">User ID</Label>
                  <Input 
                    id="userId" 
                    value={userIdToModify}
                    onChange={(e) => setUserIdToModify(e.target.value)}
                    placeholder="Enter user ID"
                  />
                </div>
                
                <div>
                  <Label>Select Tier</Label>
                  <div className="flex space-x-4 mt-2">
                    <Button
                      variant={selectedTier === 'free' ? 'default' : 'outline'}
                      onClick={() => setSelectedTier('free')}
                    >
                      Free Tier
                    </Button>
                    <Button
                      variant={selectedTier === 'premium' ? 'default' : 'outline'}
                      onClick={() => setSelectedTier('premium')}
                      className={selectedTier === 'premium' ? 'bg-canada-red hover:bg-canada-red/90' : ''}
                    >
                      Premium Tier
                    </Button>
                  </div>
                </div>
                
                <Button 
                  className="w-full bg-canada-red hover:bg-canada-red/90"
                  disabled={loading || !userIdToModify}
                  onClick={handleChangeTier}
                >
                  {loading ? 'Processing...' : 'Update Subscription'}
                </Button>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>User List</CardTitle>
              <CardDescription>Click a user to select them</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto space-y-2">
                {loading ? (
                  <p className="text-center text-gray-500">Loading users...</p>
                ) : users.length > 0 ? (
                  users.map((user) => (
                    <div 
                      key={user.user_id}
                      className="p-3 border rounded-md hover:bg-gray-50 cursor-pointer"
                      onClick={() => setUserIdToModify(user.user_id)}
                    >
                      <div className="flex justify-between items-center">
                        <div className="truncate flex-1">
                          <div className="font-medium">{user.user_id}</div>
                          <div className="text-sm text-gray-500">
                            Searches remaining: {user.searches_remaining}
                          </div>
                        </div>
                        <div className={`ml-2 px-2 py-1 text-xs rounded-full ${
                          user.tier === 'premium' 
                            ? 'bg-canada-red/10 text-canada-red' 
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {user.tier}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500">No users found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Admin;
