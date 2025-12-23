import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Templates from './components/Templates';
import Contacts from './components/Contacts';
import Categories from './components/Categories';
import BulkEmail from './components/BulkEmail';
import EmailLogs from './components/EmailLogs';
import Inbox from './components/Inbox';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-logo">📧 Email Manager</h1>
            <ul className="nav-menu">
              <li><Link to="/templates">Templates</Link></li>
              <li><Link to="/contacts">Contacts</Link></li>
              <li><Link to="/categories">Categories</Link></li>
              <li><Link to="/bulk-email">Send Bulk Email</Link></li>
              <li><Link to="/inbox">Inbox</Link></li>
              <li><Link to="/logs">Email Logs</Link></li>
            </ul>
          </div>
        </nav>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Templates />} />
            <Route path="/templates" element={<Templates />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/bulk-email" element={<BulkEmail />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/logs" element={<EmailLogs />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

