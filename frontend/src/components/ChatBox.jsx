import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { MdDelete, MdEdit } from 'react-icons/md';
import './ChatBox.css';

const socket = io('http://localhost:4000'); // Connect to server

const ChatBox = () => {
    const [message, setMessage] = useState('');
    const [chat, setChat] = useState([]);
    const [editingIndex, setEditingIndex] = useState(null);
    const messagesEndRef = useRef(null);

    const sendMessage = (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        if (editingIndex !== null) {
            // Update existing message
            setChat((prevChat) =>
                prevChat.map((msg, index) =>
                    index === editingIndex ? message : msg
                )
            );
            setEditingIndex(null);
        } else {
            // Send new message
            socket.emit('send_message', { message });
        }

        setMessage('');
    };

    const deleteMessage = (indexToDelete) => {
        setChat((prev) => prev.filter((_, index) => index !== indexToDelete));
        if (editingIndex === indexToDelete) {
            setEditingIndex(null);
            setMessage('');
        }
    };

    const editMessage = (indexToEdit) => {
        setMessage(chat[indexToEdit]);
        setEditingIndex(indexToEdit);
    };

    useEffect(() => {
        socket.on('receive_message', (data) => {
            setChat((prev) => [...prev, data.message]);
        });

        return () => socket.off('receive_message');
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chat]);

    return (
        <div className="chat-container">
            <h1 className="title">Chat App</h1>
            <div className="chat-box">
                {chat.map((msg, index) => (
                    <div key={index} className="chat-message">
                        <span>{msg}</span>
                        <div>
                            <button
                                className="delete-btn"
                                onClick={() => editMessage(index)}
                                title="Edit message"
                            >
                                <MdEdit size={18} />
                            </button>
                            <button
                                className="delete-btn"
                                onClick={() => deleteMessage(index)}
                                title="Delete message"
                            >
                                <MdDelete size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form className="chat-form" onSubmit={sendMessage}>
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your message..."
                />
                <button type="submit">
                    {editingIndex !== null ? 'Update' : 'Send'}
                </button>
            </form>
        </div>
    );
};

export default ChatBox;
