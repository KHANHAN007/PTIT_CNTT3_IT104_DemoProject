import React from 'react';
import { Provider } from 'react-redux';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { store } from './store';
import AppRouter from './router';
import './App.css';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <ConfigProvider locale={viVN}>
        <AppRouter />
      </ConfigProvider>
    </Provider>
  );
};

export default App;
