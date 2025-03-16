
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from '@/integrations/supabase/client';

const GptDebug: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const fetchDebugData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('gpt-debug', {
        method: 'GET'
      });
      
      if (error) {
        console.error('Error fetching debug logs:', error);
        return;
      }
      
      setLogs(data);
      setOpen(true);
    } catch (err) {
      console.error('Failed to fetch debug data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="text-xs bg-gray-100 hover:bg-gray-200"
          onClick={fetchDebugData}
        >
          {loading ? 'Loading debug data...' : 'GPT Debug Data'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>OpenAI GPT Debug Information</DialogTitle>
        </DialogHeader>
        
        {logs ? (
          <div className="space-y-4">
            <div className="border rounded-md p-4 bg-gray-50">
              <h3 className="font-medium mb-2">Request to OpenAI:</h3>
              <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
                {JSON.stringify(logs.request, null, 2)}
              </pre>
            </div>
            
            <div className="border rounded-md p-4 bg-gray-50">
              <h3 className="font-medium mb-2">Response from OpenAI:</h3>
              <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
                {JSON.stringify(logs.response, null, 2)}
              </pre>
            </div>

            <div className="border rounded-md p-4 bg-gray-50">
              <h3 className="font-medium mb-2">Parsed Content:</h3>
              <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
                {JSON.stringify(logs.parsedContent, null, 2)}
              </pre>
            </div>

            <div className="border rounded-md p-4 bg-gray-50">
              <h3 className="font-medium mb-2">Final Result:</h3>
              <pre className="text-xs bg-white p-3 rounded border overflow-x-auto">
                {JSON.stringify(logs.finalResult, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            {loading ? 'Loading debug information...' : 'No debug data available'}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default GptDebug;
