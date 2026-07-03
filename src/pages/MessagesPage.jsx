import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams, useNavigate, NavLink } from 'react-router-dom';
import { MessageCircle, Send, Search, ArrowLeft } from 'lucide-react';
import RequireAuth, { MESSAGING_ACCOUNTS } from '../components/RequireAuth';
import LinkedRequestBanner from '../components/LinkedRequestBanner';
import { getSession, isProvider } from '../utils/auth';
import { getRequestByConversationId } from '../utils/requests';
import {
  getConversationsForUser,
  getConversationById,
  getConversationDisplayName,
  getMessagesForConversation,
  markConversationRead,
  sendMessageAsUser,
} from '../utils/messages';

function MessagesEmptyState() {
  return (
    <div className="wa-chat-empty">
      <div className="wa-chat-empty__icon">
        <MessageCircle size={48} strokeWidth={1.25} />
      </div>
      <h2>ProService Messages</h2>
      <p>Sélectionnez une conversation pour échanger avec un professionnel.</p>
      <p className="wa-chat-empty__hint">
        Le suivi de mission (statut, lieu, urgence) se trouve dans <strong>Demandes</strong>.
      </p>
    </div>
  );
}

function isOutgoingMessage(message, accountType) {
  const viewerRole = isProvider(accountType) ? 'pro' : 'client';
  return message.sender === viewerRole;
}

function ChatPanel({ conversationId, session, onMessageSent }) {
  const conversation = getConversationById(
    session.email,
    conversationId,
    session.accountType
  );
  const [messages, setMessages] = useState(() => getMessagesForConversation(conversationId));
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (conversation) {
      markConversationRead(session.email, conversationId, session.accountType);
    }
  }, [conversation, conversationId, session.email, session.accountType]);

  useEffect(() => {
    setMessages(getMessagesForConversation(conversationId));
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!conversation) {
    return (
      <div className="wa-chat-empty wa-chat-empty--error">
        <h2>Conversation introuvable</h2>
        <button type="button" className="btn btn--primary btn--sm" onClick={() => navigate('/messages')}>
          Retour aux conversations
        </button>
      </div>
    );
  }

  const displayName = getConversationDisplayName(conversation, session.accountType);
  const linkedRequest = getRequestByConversationId(conversationId);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 150));

    const message = sendMessageAsUser(
      session.email,
      conversationId,
      session.accountType,
      input
    );

    if (message) {
      setMessages(getMessagesForConversation(conversationId));
      setInput('');
      onMessageSent?.();
    }
    setSending(false);
  };

  return (
    <>
      <header className="wa-chat__header">
        <button
          type="button"
          className="wa-chat__back"
          onClick={() => navigate('/messages')}
          aria-label="Retour aux conversations"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="wa-chat__header-avatar">{displayName.charAt(0)}</div>
        <div className="wa-chat__header-info">
          <strong>{displayName}</strong>
          <span>Conversation</span>
        </div>
      </header>

      {linkedRequest && <LinkedRequestBanner request={linkedRequest} />}

      <div className="wa-chat__thread">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`wa-bubble wa-bubble--${isOutgoingMessage(msg, session.accountType) ? 'outgoing' : 'incoming'}`}
          >
            <p>{msg.text}</p>
            <time>{msg.time}</time>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form className="wa-chat__composer" onSubmit={handleSend}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Écrivez un message…"
          aria-label="Message"
        />
        <button
          type="submit"
          className="wa-chat__send"
          disabled={sending || !input.trim()}
          aria-label="Envoyer"
        >
          <Send size={20} />
        </button>
      </form>
    </>
  );
}

function MessagesContent() {
  const { id: activeId } = useParams();
  const session = getSession();
  const [listVersion, setListVersion] = useState(0);
  const [search, setSearch] = useState('');

  const conversations = getConversationsForUser(session.email, session.accountType);
  const refreshList = useCallback(() => setListVersion((v) => v + 1), []);

  const filtered = conversations.filter((conv) => {
    if (!search.trim()) return true;
    const name = getConversationDisplayName(conv, session.accountType).toLowerCase();
    const q = search.toLowerCase();
    return (
      name.includes(q) ||
      conv.lastMessage?.toLowerCase().includes(q) ||
      conv.requestTitle?.toLowerCase().includes(q)
    );
  });

  const hasConversations = conversations.length > 0;
  const showChat = Boolean(activeId);

  return (
    <div className={`page page--messages-wa${showChat ? ' page--messages-wa--chat-open' : ''}`}>
      <div className={`wa-messenger${showChat ? ' wa-messenger--has-chat' : ''}`}>
        <aside className="wa-messenger__sidebar">
          <header className="wa-sidebar__head">
            <h1>Messages</h1>
            <p>Échanges avec vos contacts — le dossier mission reste dans Demandes.</p>
          </header>

          <div className="wa-sidebar__search">
            <Search size={18} />
            <input
              type="search"
              placeholder="Rechercher une conversation…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rechercher"
            />
          </div>

          {!hasConversations ? (
            <div className="wa-sidebar__empty">
              <MessageCircle size={32} />
              <p>Aucune conversation</p>
              <Link to="/recherche" className="btn btn--primary btn--sm">
                Voir la carte
              </Link>
            </div>
          ) : (
            <div className="wa-sidebar__list" key={listVersion}>
              {filtered.map((conv) => {
                const name = getConversationDisplayName(conv, session.accountType);
                return (
                  <NavLink
                    key={conv.id}
                    to={`/messages/${conv.id}`}
                    className={({ isActive }) =>
                      `wa-conv-item${isActive ? ' wa-conv-item--active' : ''}`
                    }
                  >
                    <div className="wa-conv-item__avatar">{name.charAt(0)}</div>
                    <div className="wa-conv-item__body">
                      <div className="wa-conv-item__top">
                        <strong>{name}</strong>
                        <span>{conv.timestamp}</span>
                      </div>
                      {conv.requestId && (
                        <p className="wa-conv-item__mission">Dossier mission lié</p>
                      )}
                      <p className="wa-conv-item__preview">{conv.lastMessage}</p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="wa-conv-item__badge">{conv.unread}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          )}
        </aside>

        <section className="wa-messenger__chat" aria-label="Fil de conversation">
          {activeId ? (
            <ChatPanel
              conversationId={activeId}
              session={session}
              onMessageSent={refreshList}
            />
          ) : (
            <MessagesEmptyState />
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <RequireAuth accountTypes={MESSAGING_ACCOUNTS}>
      <MessagesContent />
    </RequireAuth>
  );
}
