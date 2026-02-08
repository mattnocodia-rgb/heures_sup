
import React, { useState } from 'react';
import { Page } from './types';
import Layout from './components/Layout';
import Home from './pages/Home';
import History from './pages/History';
import Export from './pages/Export';
import Advisor from './pages/Advisor';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);

  const renderPage = () => {
    switch (currentPage) {
      case Page.HOME:
        return <Home />;
      case Page.HISTORY:
        return <History />;
      case Page.EXPORT:
        return <Export />;
      case Page.ADVISOR:
        return <Advisor />;
      default:
        return <Home />;
    }
  };

  return (
    <Layout currentPage={currentPage} setPage={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
};

export default App;
