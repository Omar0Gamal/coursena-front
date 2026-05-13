import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { fetchMessageHistoryApi } from "@/api/messages";
import { fetchMyStudentsApi } from "@/api/teacher";
import { fetchMyEnrollmentsApi } from "@/api/enrollments";
import { fetchMyTeacherApi } from "@/api/users";
import * as signalR from "@microsoft/signalr";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Send, User as UserIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function MessagesPage() {
  const { user, connection, contacts: globalContacts } = useAuth();
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef(null);

  // Use refs to ensure the SignalR listener always has the latest state
  // without needing to re-register the listener every time state changes.
  const selectedContactRef = useRef(selectedContact);
  const userRef = useRef(user);

  useEffect(() => {
    selectedContactRef.current = selectedContact;
  }, [selectedContact]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Use global contacts but allow for local auto-selection if needed
  useEffect(() => {
    if (user?.role === "Student" && globalContacts.length > 0 && !selectedContact) {
      setSelectedContact(globalContacts[0]);
    }
  }, [user?.role, globalContacts, selectedContact]);

  useEffect(() => {
    if (connection) {
      const handleReceive = (arg1, arg2, arg3, arg4) => {
        let sId, content, time, sName;

        // Handle both object payload and multiple arguments
        if (typeof arg1 === 'object' && arg1 !== null && arg1.senderId) {
          sId = arg1.senderId;
          content = arg1.content || arg1.messageContent;
          time = arg1.sentAt || arg1.timestamp;
          sName = arg1.senderName;
        } else {
          sId = arg1;
          content = arg2;
          time = arg3;
          sName = arg4;
        }

        console.log("[MessagesPage] ReceiveMessage triggered:", { sId, content, time, sName });
        
        const currentSelectedContact = selectedContactRef.current;
        const currentUser = userRef.current;
        
        if (!currentUser) {
          console.warn("[MessagesPage] No current user in ref, skipping update.");
          return;
        }

        const currentUserId = (currentUser.id || currentUser.Id)?.toString().toLowerCase();
        const incomingSenderId = sId?.toString().toLowerCase();
        
        console.log("[MessagesPage] Context Check:", { 
          currentUserId, 
          incomingSenderId, 
          selectedContactId: currentSelectedContact?.id?.toString().toLowerCase() 
        });

        // Update local state if message is from the selected contact
        // OR if it's from me (received on another device/tab)
        const isFromSelected = currentSelectedContact && incomingSenderId === currentSelectedContact.id?.toString().toLowerCase();
        const isFromMe = incomingSenderId === currentUserId;

        if (isFromSelected || isFromMe) {
          console.log("[MessagesPage] Message matches selected contact or current user. Updating state.");
          setMessages(prev => {
            // Check for potential duplicate from optimistic update (if it was from me)
            if (isFromMe) {
               const isDuplicate = prev.some(m => 
                 m.content === content && 
                 Math.abs(new Date(m.createdAt) - new Date(time || new Date())) < 5000
               );
               if (isDuplicate) {
                 console.log("[MessagesPage] Duplicate detected, skipping.");
                 return prev;
               }
            }

            return [...prev, {
              senderId: sId,
              content: content,
              createdAt: time || new Date().toISOString()
            }];
          });
        } else {
          console.log("[MessagesPage] Message does NOT match selected contact or current user. Ignoring.");
        }
      };

      console.log("Registering ReceiveMessage listener");
      connection.on("ReceiveMessage", handleReceive);
      
      return () => {
        console.log("Unregistering ReceiveMessage listener");
        connection.off("ReceiveMessage", handleReceive);
      };
    }
  }, [connection]); // Only depend on connection

  useEffect(() => {
    // Load history when a contact is selected
    if (selectedContact) {
      const loadHistory = async () => {
        try {
          const history = await fetchMessageHistoryApi(selectedContact.id);
          setMessages(history || []);
        } catch (err) {
          console.error("Failed to load history:", err);
        }
      };
      loadHistory();
    } else {
      setMessages([]);
    }
  }, [selectedContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact || !connection) return;

    const messageToSend = newMessage;
    setNewMessage(""); // Clear input early

    try {
      // OPTIMISTIC UPDATE: Show message immediately for the sender
      const tempId = user?.id || user?.Id;
      setMessages(prev => [...prev, {
         senderId: tempId,
         content: messageToSend,
         createdAt: new Date().toISOString()
      }]);

      await connection.invoke("SendMessage", selectedContact.id, messageToSend);
    } catch (e) {
      console.error(e);
      toast.error("Failed to send message.");
      // Rollback or show error could be added here
    }
  };

  return (
    <div className="container mx-auto p-6 h-[calc(100vh-4rem)] flex gap-4">
      {/* Contacts Sidebar */}
      <Card className="w-1/3 flex flex-col overflow-hidden max-w-sm">
        <div className="p-4 font-bold border-b bg-muted/50">
          {user?.role === "Teacher" ? "Your Students" : "Your Teacher"}
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
          {globalContacts.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground p-4">No contacts found.</p>
          ) : (
            globalContacts.map(contact => (
              <button
                key={contact.id}
                onClick={() => setSelectedContact(contact)}
                className={`w-full text-left p-3 rounded-lg flex items-center gap-3 hover:bg-muted transition-colors ${selectedContact?.id === contact.id ? 'bg-primary/10 border-primary/20 border' : 'border border-transparent'}`}
              >
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                  {contact.name?.charAt(0) || <UserIcon className="h-5 w-5" />}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="font-semibold truncate text-sm">{contact.name || "Unknown User"}</p>
                </div>
              </button>
            ))
          )}
        </div>
      </Card>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col overflow-hidden">
        {selectedContact ? (
          <>
            <div className="p-4 border-b bg-muted/50 font-bold flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
                  {selectedContact.name?.charAt(0) || <UserIcon className="h-4 w-4" />}
              </div>
              {selectedContact.name}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  No messages yet. Say hi!
                </div>
              ) : (
                messages.map((msg, i) => {
                  const isMine = msg.senderId?.toString().toLowerCase() === (user?.id || user?.Id)?.toString().toLowerCase();
                  return (
                    <div key={i} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[70%] p-3 rounded-lg text-sm ${isMine ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'}`}>
                        {msg.content}
                      </div>
                      <span className="text-[10px] text-muted-foreground mt-1 px-1">
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input 
                  value={newMessage} 
                  onChange={(e) => setNewMessage(e.target.value)} 
                  placeholder="Type your message..." 
                  className="flex-1"
                />
                <Button type="submit" disabled={!newMessage.trim() || !connection}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground flex-col gap-2">
            <UserIcon className="h-12 w-12 opacity-20" />
            <p>Select a contact to start messaging</p>
          </div>
        )}
      </Card>
    </div>
  );
}
