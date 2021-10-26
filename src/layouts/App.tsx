import React, { useEffect, useState } from 'react';
import { Divider, Layout, Menu, message, Modal, notification, Tabs } from 'antd';
import { CloudSyncOutlined, ExclamationCircleOutlined, FolderOpenOutlined } from '@ant-design/icons';
import Connection from '../lib/entity/Connection';
import Subscription from '../lib/entity/Subscription';
import '../styles/App.scss';
import ControllerEventEmitter from '../lib/event/ControllerEventEmitter';
import ConnectionManager from '../components/ConnectionManager';
import GpbManager from '../components/GpbManager';
import Db from '../lib/db/db';
import _ from 'lodash';
import ConnectionPane from '../components/ConnectionPane';
import { sleep } from '../lib/util/ToolFuncUtil';
import MqttClientManagerUtil from '../lib/util/MqttClientManagerUtil';

// interface AppBarProps extends MuiAppBarProps {
//     open?: boolean;
// }

function App() {
    const [titleText, setTitleText] = useState('MqttSuber');
    const [siderWidth, setSiderWidth] = useState(300);
    const [activeTabKey, setActiveTabKey] = useState('tab-connection');
    const [subscriptionPanes, setSubscriptionPanes] = useState<(Element | JSX.Element)[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    // const [connectionItems, setConnectionItems] = useState<(Element | JSX.Element)[]>([]);
    // const [openedConnectionIds, setOpenedConnectionIds] = useState<string[]>([]);

    useEffect(() => {
        const showMessageListener = (msg: string, type: string, duration: number) => {
            switch (type) {
                case 'error': message.error(msg, duration); break;
                case 'warning': message.warning(msg, duration); break;
                case 'success': message.success(msg, duration); break;
            }
        };
        const showNotificationListener = (title: string, content: string, duration: number) => {
            notification.open({
                message: title,
                description: content,
                duration
            });
        };
        ControllerEventEmitter.addOpenConnectionListener(openConnection);
        ControllerEventEmitter.addShowMessageLister(showMessageListener);
        ControllerEventEmitter.addShowNotificationLister(showNotificationListener)
        return () => {
            ControllerEventEmitter.removeOpenConnectionListener(openConnection);
            ControllerEventEmitter.removeShowMessageLister(showMessageListener);
            ControllerEventEmitter.removeShowNotificationLister(showNotificationListener);
        }
    }, []);

    const openConnection = async (connectionId: string) => {
        try {
            if (MqttClientManagerUtil.getByConnectionId(connectionId)) {
                ControllerEventEmitter.emitMessage('连接已打开,无需重复打开', 'warning');
                return;
            }
            const connection = await Db.findOneConnection({id: connectionId});
            // TODO create new mqtt client
            try {
                const mc = await MqttClientManagerUtil.openConnection(connection);
            } catch (e) {
                ControllerEventEmitter.emitMessage(`连接${connection.alias}打开失败`, 'error');
                return;
            }
            setConnections(items => [...items, connection]);
            setActiveTabKey(connection.id);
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
        await sleep(1.2)
        const filterConns = _.filter(connections, conn => conn.key !== connectionId && conn.key !== activeTabKey);
        MqttClientManagerUtil.closeConnection(connectionId);
        setActiveTabKey(filterConns.length ? filterConns[0].id : 'tab-connection');
    }

    const editConnectionTab = (e:  React.MouseEvent | React.KeyboardEvent | string, action: 'remove' | 'add') => {
        const targetKey = e as string;
        console.log('target action = ', targetKey, action)
        if (action === 'remove') {
            Modal.confirm({
                title: 'Close Connection',
                icon: <ExclamationCircleOutlined />,
                content: 'Sure to close connection?',
                okText: 'OK',
                cancelText: 'CANCEL',
                onOk: () => closeConnection(targetKey)
            });
        } else if (action === 'add') {
            setActiveTabKey('tab-connection');
            ControllerEventEmitter.emitAddConnection();
        }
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
                                    style={{height: '100%'}}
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

