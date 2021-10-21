import { Divider, Layout, Menu, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import { UserOutlined } from '@ant-design/icons';
import wireLessSvg from "../assets/wireless.svg"
import ConnectionItem from '../components/ConnectionItem';
import Connection from '../lib/entity/Connection';
import Subscription from '../lib/entity/Subscription';
import '../styles/App.scss';
import ControllerEventEmitter from '../lib/event/ControllerEventEmitter';
import ConnectionManager from '../components/ConnectionManager';

// interface AppBarProps extends MuiAppBarProps {
//     open?: boolean;
// }

function tabProps(id: string) {
    return {
        id: `sub-tab-${id}`,
        'aria-controls': `sub-tabpanel-${id}`,
    };
}
// let id = 0;
function App() {
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderWidth, setSiderWidth] = useState(300);
    const [subscriptionPanes, setSubscriptionPanes] = useState<(Element | JSX.Element)[]>([]);
    const [connectionItems, setConnectionItems] = useState<(Element | JSX.Element)[]>([]);

    alert('!!!')

    useEffect(() => {
        const connection = new Connection();
        connection.alias = ""
        setConnectionItems(items => [...items, <ConnectionItem connectionId="LLLLLLLLLLLLLLLLLLSSSSSSSSSSSS" />]);
        // setSubscriptionPanes(items => [...items, (
        //     <Tabs.TabPane tab='Connections' key='1'>
        //         Connections
        //     </Tabs.TabPane>
        // )])
    }, []);

    const openConnection = (connectionId: string) => {
        setConnectionItems(items => [...items, <ConnectionItem connectionId={connectionId} />]);
    }

    useEffect(() => {
        ControllerEventEmitter.addOpenConnectionListener(openConnection);
        return () => {
            ControllerEventEmitter.removeOpenConnectionListener(openConnection);
        }
    }, []);


    return (
        <Layout>
            <Layout.Header style={{padding: 0}}>          
                <div className="logo" />
            </Layout.Header>
            <Layout>
                <Layout.Sider
                    theme='light'
                    style={{
                        overflow: 'auto',
                        height: '100vh',
                        position: 'fixed',
                        left: 0
                    }}
                    width={siderWidth}
                >
                    <Menu theme='light' mode="inline" defaultSelectedKeys={['1']}>
                        <Menu.Item key="1" icon={<UserOutlined />}>
                            Connection Manager
                        </Menu.Item>
                        <Menu.Item key="2" icon={<UserOutlined />}>
                            GPB Manager
                        </Menu.Item>
                        <Divider orientation='left' plain>Opened Connection</Divider>
                        {connectionItems.map(ci => ci)}
                    </Menu>
                </Layout.Sider>
                <Layout style={{marginLeft: siderWidth}}>
                    <Layout.Content style={{margin: '24px 16px 0', overflow: 'initial', height: 'calc(100vh - 120px)'}}>
                        <Tabs defaultActiveKey="1" tabPosition='top'>
                            <Tabs.TabPane tab='Connections' key='1'><ConnectionManager /></Tabs.TabPane>
                            {subscriptionPanes.map(sp => sp)}
                        </Tabs>
                    </Layout.Content>
                </Layout>
            </Layout>
        </Layout>
    );
}

export default App;

