import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Layout from './components/Layout';
import DataManagement from './pages/DataManagement';
import ValidationManagement from './pages/ValidationManagement';
import UploadManagement from './pages/UploadManagement';
import HistoryRecord from './pages/HistoryRecord';
import './App.css';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<DataManagement />} />
            <Route path="/data" element={<DataManagement />} />
            <Route path="/validation" element={<ValidationManagement />} />
            <Route path="/upload" element={<UploadManagement />} />
            <Route path="/history" element={<HistoryRecord />} />
          </Routes>
        </Layout>
      </Router>
    </ConfigProvider>
  );
}

export default App;
