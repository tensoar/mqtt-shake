import { ipcRenderer } from 'electron';
import React from 'react';
import ReactDOM from 'react-dom';
import { Button, Layout, Menu, notification, Tabs, Form, Input, Select, message, Row, Col } from "antd";
import { DesktopOutlined, PieChartOutlined, UserOutlined, EnvironmentTwoTone } from '@ant-design/icons';
import SubMenu from "antd/lib/menu/SubMenu";
import Modal from 'antd/lib/modal/Modal';
import * as _ from 'lodash';

import GpbManager from "../js/gpb_manager";
import SavedSub from "../js/saved_sub";
import { gpbDb, subDb } from '../lib/storage';
import Sub from '../js/sub';

const { Header, Content, Sider } = Layout;
const { TabPane } = Tabs;

class MainComponent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            gpbField: <div></div>,
            collapsed: false,
            modalVisible: false,
            confirmLoading: false,
            curPaneKey: 'panel_sub',
            gpbFileSelectLoading: false,
            tabPanes: [{
                title: "保存的订阅",
                key: 'panel_sub',
                closable: true,
                component: <SavedSub />
            }],
            openedPnes: [{
                key: 'panel_sub',
                title: "保存的订阅"
            }],
            gpbFileOptions: [],
            layoutHeader: '保存的订阅'
        };
        this.onCollapse = this.onCollapse.bind(this);
        this.addSub = this.addSub.bind(this);
        this.cancelAddSub = this.cancelAddSub.bind(this);
        this.editTab = this.editTab.bind(this);
        this.openTab = this.openTab.bind(this);
        this.getGpbFiles = this.initGpbFileOptions.bind(this);
        this.gpbFieldControl = this.gpbFieldControl.bind(this);
        this.addSubFormRef = React.createRef();
    }

    async componentDidMount() {
        ipcRenderer.on('open_sub', async (event, note) => {
            const sub = await subDb.findOneSync({note: note});
            this.openTab(`$panel_${sub._id}`, sub);

        })
    }

    onCollapse(collapsed) {
        this.setState({collapsed});
        ipcRenderer.send('collapsed', collapsed? 1: 0);
    }

    async gpbFieldControl(show) {
        if (!show) {
            this.setState({
                gpbField: <div></div>
            })
        } else {
            await this.initGpbFileOptions();
            this.setState({
                gpbField: <div>
                    <Form.Item
                        label="GPB"
                        name="gpb"
                        rules={[{required: true, message:"请选择gpb文件"}]}
                    >
                        <Select
                            placeholder="选择gpb文件"
                            loading={this.state.gpbFileSelectLoading}
                            // onDropdownVisibleChange={open => {
                            //     this.setState({gpbFileSelectLoading: open? true: false});
                            //     if (open) {
                            //         this.initGpbFileOptions()
                            //     }
                            // }}
                            options={this.state.gpbFileOptions}
                            allowClear>
                                {/* {
                                    _.forEach(this.state.gpbFiles, gpbFile => {
                                        <Select.Option value={gpbFile._id}>{gpbFile.note}</Select.Option>
                                    })
                                } */}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        label="GPB消息类型"
                        name="messageType"
                        rules={[{required: true, message: "请填写对应的gpb消息类型名称"}]}
                    >
                        <Input />
                    </Form.Item>
                </div>
            })
        }
    }

    async addSub(values) {
        this.setState({
            confirmLoading: true
        });

        if (await subDb.findOneSync({note: values.note})) {
            message.warning('备注名称已存在');
            this.setState({
                confirmLoading: false
            });
            return
        }

        const newSub = await subDb.insertSync(values);

        this.openTab(`$panel_${newSub._id}`, newSub);

        this.setState({
            confirmLoading: false,
            modalVisible: false
        });
        this.setState({gpbField: <div></div>});
        ipcRenderer.send('reload_saved_sub');
        this.addSubFormRef.current.resetFields();
    }

    cancelAddSub() {
        this.setState({
            confirmLoading: false,
            modalVisible: false
        });
        notification.warning({
            message: 'Notification Title',
            description: '已取消添加订阅',
            duration: 2
        });
        this.setState({gpbField: <div></div>});
        this.addSubFormRef.current.resetFields();
    }

    openTab(key, opts) {
        const panel = _.find(this.state.tabPanes, {key});
        if (panel) {
            this.setState({
                curPaneKey: key,
                layoutHeader: panel.title
            });
        } else {
            let paneTitle = "", paneKey = "";
            if (key === 'panel_gpb') {
                paneKey = 'panel_gpb';
                paneTitle = "GPB管理";
                this.setState({
                    tabPanes: [...this.state.tabPanes, {
                        title: paneTitle,
                        key: paneKey,
                        closable: true,
                        component: <GpbManager />
                    }],
                    layoutHeader: "GPB管理"
                });
            } else if (key === 'panel_sub') {
                paneKey = 'panel_sub';
                paneTitle = "保存的订阅";
                this.setState({tabPanes: [...this.state.tabPanes, {
                    title: paneTitle,
                    key: paneKey,
                    closable: true,
                    component: <SavedSub />
                }], layoutHeader: "保存的订阅"});
            } else {
                paneKey = key;
                paneTitle = opts.topic;
                this.setState({tabPanes: [...this.state.tabPanes, {
                    title: paneTitle,
                    key: paneKey,
                    closable: true,
                    component: <Sub {...opts} />
                }]});
                this.setState({
                    layoutHeader: opts.topic
                });
            }
            this.setState({
                curPaneKey: key,
                openedPnes: [...this.state.openedPnes, {
                    key: paneKey,
                    title: paneTitle
                }]
            })
        }
    }
    
    editTab(targetKey, action) {
        switch(action) {
            case 'add': {
                this.openTab('panel_gpb');
                break;
            };
            case 'remove': {
                this.deleteTab(targetKey);
                break
            }
        }
        // this[action](targetKey);
    }

    deleteTab(targetKey) {
        const {tabPanes, curPaneKey} = this.state;
        let newActiveKey = curPaneKey;
        let lastIndex;
        _.forEach(tabPanes, (pane, index) => {
            if (pane.key === targetKey) {
                lastIndex = index - 1;
            }
        });
        let willClosedPane = _.find(tabPanes, pane => pane.key === targetKey);
        const newPanes = _.filter(tabPanes, pane => pane.key !== targetKey);
        if (newPanes.length && newActiveKey === targetKey) {
            if (lastIndex >= 0) {
                newActiveKey = newPanes[lastIndex].key;
            } else {
                newActiveKey = newPanes[0].key;
            }
        }
        this.setState({
            tabPanes: newPanes,
            curPaneKey: newActiveKey,
            openedPnes: _.filter(this.state.openedPnes, it => it.key !== targetKey)
        });
        if (willClosedPane) {
            // delete willClosedPane;
            willClosedPane = null;
        }
    }

    async initGpbFileOptions() {
        const gpbFiles = await gpbDb.findAllSync();
        this.setState({
            gpbFileOptions: _.map(gpbFiles, it => {
                return {
                    label: it.note,
                    key: it._id,
                    value: it._id
                }
            })
        });
        console.log('options = ', this.state.gpbFileOptions)
        setTimeout(() => this.setState({gpbFileSelectLoading: false}), 1 * 1000);
        // this.setState({gpbFileSelectLoading: false});
    }

    render() {
        return(
            <div>
                <Modal
                    title="新建订阅"
                    visible={this.state.modalVisible}
                    footer={null}
                >
                    <Form
                        ref={this.addSubFormRef}
                        name="addSubForm"
                        onFinish={this.addSub}
                    >
                        <Form.Item
                            label="备注"
                            name="note"
                            rules={[{required: true, message: "请填写备注信息"}]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="IP"
                            name="ip"
                            rules={[{required: true, message: "请填写ip信息"}]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="端口"
                            name="port"
                            rules={[{required: true, message: "请填写端口信息"}]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="主题"
                            name="topic"
                            rules={[{required: true, message: "请填写主题信息(支持通配)"}]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            label="负载类型"
                            name="type"
                            rules={[{required: true, message: "请填写主题信息(支持通配)"}]}
                        >
                            <Select
                                placeholder="选择负载的加密类型"
                                onChange={(value, option) => this.gpbFieldControl(value === 'gpb')}
                                allowClear>
                                    <Select.Option value="plain_text">普通字符串</Select.Option>
                                    <Select.Option value="json">JSON</Select.Option>
                                    <Select.Option value="gpb">Google Protocal Buffer</Select.Option>
                            </Select>
                        </Form.Item>
                        {this.state.gpbField}
                        <Row>
                            <Col span={12}>
                                <Form.Item>
                                    <Button type="primary" htmlType="submit">
                                        确定
                                    </Button>
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item>
                                    <Button type="waining" htmlType="button" onClick={this.cancelAddSub}>
                                        取消
                                    </Button>
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form>
                </Modal>
                <Layout style={{minHeight: '100vh'}}>
                    <Sider collapsible collapsed={this.state.collapsed} onCollapse={this.onCollapse}>
                        <div className="logo" />
                        <Menu theme="dark" defaultSelectedKeys={['1']} mode="inline">
                            <Menu.Item key="menu_saved" icon={<PieChartOutlined />} onClick={() => this.openTab('panel_sub')}>保存的订阅</Menu.Item>
                            <Menu.Item key="menu_gpb" icon={<DesktopOutlined />} onClick={() => this.openTab('panel_gpb')}>GPB</Menu.Item>
                            <Menu.Item key="menu_new" icon={<PieChartOutlined />} onClick={() => this.setState({modalVisible: !this.state.modalVisible})}>新建</Menu.Item>
                            <SubMenu key="menu_opened" icon={<UserOutlined />} title="打开的">
                                {_.map(this.state.openedPnes, op =>
                                    <Menu.Item key={op.key} onClick={() => this.openTab(op.key)}>{op.title}</Menu.Item>
                                )}
                            </SubMenu>
                        </Menu>
                    </Sider>
                    <Layout className="site-layout">
                        <Header className="site-layout-background" style={{paddingLeft: 20}}>
                                <h3><span><EnvironmentTwoTone /></span>&nbsp;{this.state.layoutHeader}</h3>
                        </Header>
                        <Content style={{margin: '16px 16px', minHeight: '500px'}}>
                            <div className="site-layout-background" style={{padding: 24, minHeight: 360}}>
                                <Tabs
                                    type="editable-card"
                                    onChange={this.openTab}
                                    activeKey={this.state.curPaneKey}
                                    onEdit={this.editTab}
                                    hideAdd
                                >
                                    {
                                        this.state.tabPanes.map(pane => (
                                            <TabPane tab={pane.title} key={pane.key} closable={pane.closable} style={{position: 'relative'}}>
                                                {pane.component}
                                            </TabPane>
                                        ))
                                    }
                                </Tabs>
                            </div>
                        </Content>
                    </Layout>
                </Layout>
            </div>
        )
    }
};

window.onload = () => {
    ReactDOM.render(<MainComponent />, document.getElementById("main"))
}