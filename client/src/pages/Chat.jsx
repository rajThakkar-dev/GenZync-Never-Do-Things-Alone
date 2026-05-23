import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, ArrowLeft, MessageCircle, Zap } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { getDefaultAvatar, timeAgo } from '../utils/constants';
import toast from 'react-hot-toast';

const Chat = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => { fetchChats(); }, []);
  useEffect(() => { if (userId) loadChat(userId); }, [userId]);

  useEffect(() => {
    if (!socket) return;
    socket.on('new-message', (msg) => { setMessages(prev => [...prev, msg]); scrollToBottom(); });
    socket.on('user-typing', () => setTyping(true));
    socket.on('user-stop-typing', () => setTyping(false));
    return () => { socket.off('new-message'); socket.off('user-typing'); socket.off('user-stop-typing'); };
  }, [socket]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const scrollToBottom = () => setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chat');
      setChats(data.chats);
    } catch {} finally { setLoadingChats(false); }
  };

  const loadChat = async (otherUserId) => {
    setLoadingMessages(true);
    try {
      const { data } = await api.get(`/chat/${otherUserId}`);
      setMessages(data.messages);
      const chatUser = chats.find(c => c.user?._id === otherUserId)?.user;
      if (chatUser) setSelectedUser(chatUser);
      else {
        try { const { data: ud } = await api.get(`/users/${otherUserId}`); setSelectedUser(ud.user); } catch {}
      }
      socket?.emit('join-chat', otherUserId);
    } catch { toast.error('Failed to load chat'); }
    finally { setLoadingMessages(false); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !userId) return;
    if (socket) {
      socket.emit('send-message', { receiverId: userId, text: text.trim() });
      socket.emit('stop-typing', { receiverId: userId });
    } else {
      try {
        const { data } = await api.post(`/chat/${userId}`, { text: text.trim() });
        setMessages(prev => [...prev, data.message]);
      } catch (err) { toast.error(err.message); }
    }
    setText('');
  };

  const handleTyping = () => {
    if (!socket || !userId) return;
    socket.emit('typing', { receiverId: userId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => socket.emit('stop-typing', { receiverId: userId }), 2000);
  };

  const isOnline = (uid) => onlineUsers.includes(uid);

  return (
    <div style={{ height: 'calc(100vh - 60px)', display: 'flex', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div style={{ width: 280, borderRight: '4px solid var(--stroke)', display: 'flex', flexDirection: 'column', flexShrink: 0, background: 'var(--surface)' }}
        className={userId ? 'hide-on-mobile' : ''}>
        <div style={{ padding: '14px 16px', borderBottom: '2px solid var(--stroke)', background: 'var(--cyber-lime)' }}>
          <h2 className="font-headline" style={{ fontSize: 16, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 8, color: '#000' }}>
            <MessageCircle size={18} /> Messages
          </h2>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loadingChats ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div style={{ width: 28, height: 28, border: '3px solid var(--stroke)', borderTopColor: 'var(--cyber-lime)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
            </div>
          ) : chats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 16px' }}>
              <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No conversations yet</p>
              <p style={{ fontSize: 12, color: 'var(--on-surface-muted)', marginTop: 4 }}>Join an activity to start chatting!</p>
            </div>
          ) : chats.map(chat => (
            <Link key={chat.user?._id} to={`/chat/${chat.user?._id}`} style={{ textDecoration: 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderBottom: '1px solid var(--stroke-light)', background: userId === chat.user?._id ? 'var(--bg)' : 'var(--surface)', cursor: 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => { if (userId !== chat.user?._id) e.currentTarget.style.background = 'var(--bg)'; }}
                onMouseLeave={e => { if (userId !== chat.user?._id) e.currentTarget.style.background = 'var(--surface)'; }}>
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  {chat.user?.profilePhoto
                    ? <img src={chat.user.profilePhoto} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--stroke)' }} />
                    : <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid var(--stroke)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 13 }}>
                        {getDefaultAvatar(chat.user?.name)}
                      </div>
                  }
                  {isOnline(chat.user?._id) && (
                    <div style={{ position: 'absolute', bottom: -1, right: -1, width: 12, height: 12, background: '#22c55e', borderRadius: '50%', border: '2px solid var(--stroke)' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p className="font-headline" style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--on-surface)' }}>{chat.user?.name}</p>
                  <p style={{ fontSize: 11, color: 'var(--on-surface-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {chat.lastMessage?.text || 'Start a conversation'}
                  </p>
                </div>
                {chat.lastMessage && <span className="font-label-caps" style={{ fontSize: 9, flexShrink: 0, color: 'var(--on-surface-muted)' }}>{timeAgo(chat.lastMessage.createdAt)}</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Chat window */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}
        className={!userId ? 'hide-on-mobile' : ''}>
        {!userId ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{ width: 64, height: 64, background: 'var(--cyber-lime)', color: '#000', border: '3px solid var(--stroke)', boxShadow: 'var(--brutal-shadow)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MessageCircle size={30} />
            </div>
            <p className="font-headline" style={{ fontSize: 16, textTransform: 'uppercase', color: 'var(--on-surface)' }}>Select a conversation</p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{ background: 'var(--surface)', borderBottom: '3px solid var(--stroke)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <Link to="/chat" className="show-on-mobile" style={{ color: 'var(--on-surface)', textDecoration: 'none' }}><ArrowLeft size={20} /></Link>
              {selectedUser && (
                <Link to={`/profile/${selectedUser._id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
                  {selectedUser.profilePhoto
                    ? <img src={selectedUser.profilePhoto} alt="" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--stroke)' }} />
                    : <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--cyber-lime)', border: '2px solid var(--stroke)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 12 }}>
                        {getDefaultAvatar(selectedUser.name)}
                      </div>
                  }
                  <div>
                    <p className="font-headline" style={{ fontSize: 14, color: 'var(--on-surface)' }}>{selectedUser.name}</p>
                    <p className="font-label-caps" style={{ fontSize: 10, color: isOnline(selectedUser._id) ? '#16a34a' : 'var(--on-surface-muted)' }}>
                      {isOnline(selectedUser._id) ? '● ONLINE' : '○ OFFLINE'}
                    </p>
                  </div>
                </Link>
              )}
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {loadingMessages ? (
                <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 40 }}>
                  <div style={{ width: 28, height: 28, border: '3px solid var(--stroke)', borderTopColor: 'var(--cyber-lime)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                </div>
              ) : messages.length === 0 ? (
                <div style={{ textAlign: 'center', paddingTop: 40 }}>
                  <p className="font-label-caps" style={{ color: 'var(--on-surface-muted)' }}>No messages yet. Say hello! 👋</p>
                </div>
              ) : messages.map((msg, i) => {
                const isMine = msg.sender?._id === user._id || msg.sender === user._id;
                return (
                  <div key={msg._id || i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '70%', padding: '10px 14px', borderRadius: 4, border: '2px solid var(--stroke)',
                      boxShadow: isMine ? '3px 3px 0 0 var(--cyber-lime-dim)' : '3px 3px 0 0 var(--stroke)',
                      background: isMine ? 'var(--cyber-lime)' : 'var(--surface)',
                    }}>
                      <p style={{ fontSize: 14, wordBreak: 'break-word', color: isMine ? '#000' : 'var(--on-surface)', fontWeight: 500 }}>{msg.text}</p>
                      <p className="font-label-caps" style={{ marginTop: 4, fontSize: 9, color: isMine ? '#3c4d00' : 'var(--on-surface-muted)' }}>{timeAgo(msg.createdAt)}</p>
                    </div>
                  </div>
                );
              })}
              {typing && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div style={{ padding: '10px 14px', background: 'var(--surface)', border: '2px solid var(--stroke)', borderRadius: 4, boxShadow: '3px 3px 0 0 var(--stroke)' }}>
                    <p className="font-label-caps" style={{ fontSize: 10, color: 'var(--on-surface-muted)' }}>typing...</p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} style={{ background: 'var(--surface)', borderTop: '3px solid var(--stroke)', padding: '12px 16px', display: 'flex', gap: 10, flexShrink: 0 }}>
              <input value={text} onChange={e => { setText(e.target.value); handleTyping(); }}
                placeholder="Type a message..." className="input-field" style={{ flex: 1 }} maxLength={2000} />
              <button type="submit" disabled={!text.trim()} className="btn-primary" style={{ padding: '10px 16px', flexShrink: 0 }}>
                <Send size={18} />
              </button>
            </form>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @media(max-width:639px){
          .hide-on-mobile{display:none!important}
          .show-on-mobile{display:flex!important}
        }
        @media(min-width:640px){
          .show-on-mobile{display:none!important}
        }
      `}</style>
    </div>
  );
};

export default Chat;
