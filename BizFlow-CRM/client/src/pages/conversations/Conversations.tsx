import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useCustomers } from "@/hooks/use-customers";
import { useConversations, useCreateConversation } from "@/hooks/use-conversations";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { Send, Phone, MoreVertical, ExternalLink } from "lucide-react";
import { format } from "date-fns";

export default function Conversations() {
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  
  // Fetch customers sorted by last interaction (the backend might need to support this sorting explicitly, 
  // but for now we assume the list returns them. In a real app we'd sort locally or request sort)
  const { data: customers } = useCustomers();
  
  // Derived sorting
  const sortedCustomers = customers?.slice().sort((a, b) => {
    const dateA = a.lastInteractionAt ? new Date(a.lastInteractionAt).getTime() : 0;
    const dateB = b.lastInteractionAt ? new Date(b.lastInteractionAt).getTime() : 0;
    return dateB - dateA;
  });

  const { data: messages, isLoading: messagesLoading } = useConversations(selectedCustomerId!);
  const sendMessageMutation = useCreateConversation();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !messageText.trim()) return;

    sendMessageMutation.mutate({
      customerId: selectedCustomerId,
      message: messageText,
      direction: "outbound"
    }, {
      onSuccess: () => setMessageText("")
    });
  };

  const selectedCustomer = customers?.find(c => c.id === selectedCustomerId);

  return (
    <Layout>
      <div className="flex h-[calc(100vh-140px)] gap-6 rounded-2xl overflow-hidden bg-card border border-border shadow-sm">
        
        {/* Sidebar List */}
        <div className="w-80 border-r border-border flex flex-col bg-muted/10">
          <div className="p-4 border-b border-border">
            <h3 className="font-bold text-lg">Messages</h3>
            <Input placeholder="Search chats..." className="mt-2 bg-background" />
          </div>
          <ScrollArea className="flex-1">
            <div className="flex flex-col p-2 gap-1">
              {sortedCustomers?.map(customer => (
                <button
                  key={customer.id}
                  onClick={() => setSelectedCustomerId(customer.id)}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg text-left transition-all",
                    selectedCustomerId === customer.id 
                      ? "bg-primary/10 hover:bg-primary/15" 
                      : "hover:bg-muted"
                  )}
                >
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-300 flex items-center justify-center text-sm font-bold text-gray-600 shrink-0 border border-border">
                    {customer.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className={cn("font-medium truncate", selectedCustomerId === customer.id ? "text-primary-foreground font-bold text-foreground" : "text-foreground")}>{customer.name}</span>
                      {customer.lastInteractionAt && (
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {format(new Date(customer.lastInteractionAt), 'MMM d')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{customer.phone}</p>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-background relative">
          {selectedCustomerId ? (
            <>
              {/* Chat Header */}
              <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                     {selectedCustomer?.name.substring(0, 2)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{selectedCustomer?.name}</h4>
                    <p className="text-xs text-muted-foreground">{selectedCustomer?.phone}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                   <Button variant="outline" size="sm" asChild className="gap-2">
                     <a href={`https://wa.me/${selectedCustomer?.phone}`} target="_blank" rel="noopener noreferrer">
                       <ExternalLink className="h-4 w-4" />
                       Open WhatsApp
                     </a>
                   </Button>
                </div>
              </div>

              {/* Messages List */}
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4">
                  {messages?.map((msg) => {
                    const isOutbound = msg.direction === 'outbound';
                    return (
                      <div key={msg.id} className={cn("flex", isOutbound ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow-sm",
                          isOutbound 
                            ? "bg-primary text-primary-foreground rounded-tr-none" 
                            : "bg-white border border-border rounded-tl-none"
                        )}>
                          <p>{msg.message}</p>
                          <span className={cn(
                            "text-[10px] mt-1 block opacity-70",
                            isOutbound ? "text-primary-foreground" : "text-muted-foreground"
                          )}>
                            {msg.timestamp ? format(new Date(msg.timestamp), 'p') : ''}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  {messages?.length === 0 && (
                     <div className="flex h-full items-center justify-center text-muted-foreground text-sm opacity-50 italic">
                        No history yet. Start a conversation.
                     </div>
                  )}
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="p-4 border-t border-border bg-card">
                <form onSubmit={handleSend} className="flex gap-2">
                  <Input 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type an internal note or log a message..." 
                    className="flex-1"
                  />
                  <Button type="submit" size="icon" disabled={!messageText.trim() || sendMessageMutation.isPending}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
               <div className="h-20 w-20 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                  <MessageSquare className="h-10 w-10 opacity-20" />
               </div>
               <p>Select a customer to view conversation history</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
