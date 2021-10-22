import React, { useEffect, useState } from 'react';
import { Divider, Layout, Menu, Modal, Tabs } from 'antd';
import { CloudSyncOutlined, ExclamationCircleOutlined, FolderOpenOutlined } from '@ant-design/icons';
import ConnectionItem from '../components/ConnectionItem';
import Connection from '../lib/entity/Connection';
import Subscription from '../lib/entity/Subscription';
import '../styles/App.scss';
import ControllerEventEmitter from '../lib/event/ControllerEventEmitter';
import ConnectionManager from '../components/ConnectionManager';
import GpbManager from '../components/GpbManager';
import Db from '../lib/db/db';
import _ from 'lodash';
import MenuItem from 'antd/lib/menu/MenuItem';
import ConnectionPane from '../components/ConnectionPane';
import { sleep } from '../lib/util/ToolFuncUtil';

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
    const [activeTabKey, setActiveTabKey] = useState('tab-connection');
    const [subscriptionPanes, setSubscriptionPanes] = useState<(Element | JSX.Element)[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    // const [connectionItems, setConnectionItems] = useState<(Element | JSX.Element)[]>([]);
    const [openedConnectionIds, setOpenedConnectionIds] = useState<string[]>([]);

    useEffect(() => {
        ControllerEventEmitter.addOpenConnectionListener(openConnection);
        return () => {
            ControllerEventEmitter.removeOpenConnectionListener(openConnection);
        }
    }, []);

    const openConnection = async (connectionId: string) => {
        try {
            if (openedConnectionIds.includes(connectionId)) {
                alert('链接已打开,无需重复打开');
                return;
            }
            const connection = await Db.findOneConnection({id: connectionId});
            // TODO create new mqtt client
            setConnections(items => [...items, connection]);
            // setConnectionPanes(items => [...items, <ConnectionItem connection={connection} connectionId={connectionId} />]);
            setOpenedConnectionIds(ids => [connectionId, ...ids]);
        } catch (e) {
            console.log(e);
            // TODO emit error message
        }
    }

    const closeConnection = async (connectionId: string) => {
        // TODO 销毁连接 销毁订阅
        setConnections(items => {
            _.remove(items, item => item.id === connectionId);
            return items;
        });
        console.log('conntions length = ', connections.length);
        console.log('active tab key = ', activeTabKey);
        await sleep(1.2)
        const filterConns = _.filter(connections, conn => conn.key !== connectionId && conn.key !== activeTabKey);
        console.log('filter length = ', filterConns.length);
        setActiveTabKey(filterConns.length ? filterConns[0].id : 'tab-connection');
    }

    const editConnectionTab = (e:  React.MouseEvent | React.KeyboardEvent | string, action: 'remove' | 'add') => {
        const targetKey = e as string;
        console.log('target action = ', targetKey, action)
        if (action !== 'remove') {
            return;
        }
        Modal.confirm({
            title: 'Close Connection',
            icon: <ExclamationCircleOutlined />,
            content: 'Sure to close connection?',
            okText: 'OK',
            cancelText: 'CANCEL',
            onOk: () => closeConnection(targetKey)
        });
    }

    return (
        <Layout>
            <Layout.Header style={{padding: 0}}>          
                <div className="logo" />
            </Layout.Header>
            <Layout>
                {/* <Layout.Sider
                    theme='light'
                    style={{
                        overflow: 'auto',
                        height: '100vh',
                        position: 'fixed',
                        left: 0
                    }}
                    width={siderWidth}
                >
                    <Menu forceSubMenuRender theme='light' mode="inline" defaultSelectedKeys={['menu-connection']}>
                        <Menu.Item key="menu-connection" icon={<CloudSyncOutlined />} onClick={() => setActiveTabKey('tab-connection')}>
                            Connection Manager
                        </Menu.Item>
                        <Menu.Item key="menu-gpb" icon={<FolderOpenOutlined />} onClick={() => setActiveTabKey('tab-gpb')}>
                            GPB Manager
                        </Menu.Item>
                        <Divider orientation='left' plain>Opened Connection</Divider>
                        {connectionItems.map(ci => ci)}
                    </Menu>
                </Layout.Sider> */}
                <Layout>
                    <Layout.Content style={{margin: '24px 16px 0', overflow: 'initial', height: 'calc(100vh - 120px)'}}>
                        <Tabs
                            type="editable-card"
                            defaultActiveKey="tab-connection"
                            tabPosition='top'
                            activeKey={activeTabKey}
                            onEdit={editConnectionTab}
                            onChange={(key) => setActiveTabKey(key)}
                        >
                            <Tabs.TabPane tab='Connections' key='tab-connection' closable={false}><ConnectionManager /></Tabs.TabPane>
                            <Tabs.TabPane tab='GPB' key='tab-gpb' closable={false}><GpbManager /></Tabs.TabPane>
                            {connections.map(conn =>
                                <Tabs.TabPane
                                    closable
                                    key={conn.id}
                                    tab={conn.alias || `${conn.host}:${conn.port}`}
                                >
                                    <ConnectionPane connection={conn} />
                                </Tabs.TabPane>
                            )}
                            {/* {subscriptionPanes.map(sp => sp)} */}
                        </Tabs>
                    </Layout.Content>
                </Layout>
            </Layout>
        </Layout>
    );
}

export default App;

