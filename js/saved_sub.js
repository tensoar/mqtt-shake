const {ipcRenderer, remote} = require('electron')
const storage = require("../js/storage")

const table = layui.table
const $ = layui.$
async function init() {
    let allSub = await storage.getAllSub().catch(e => alert(JSON.stringify(e)))
    // alert(JSON.stringify(allSub))
    allSub.map(ele => ele.broker = `${ele.ip}:${ele.port}`)
    table.render({
        elem: '#saved_sub_table',
        height: 312,
        data: allSub,
        page: true,
        height: 'full-20',
        toolbar: '#toolbar',
        defaultToolbar: ['filter', 'exports'],
        cols: [[
          {type: 'checkbox'},
          {field: 'note', title: 'Note', edit: 'text', width:200},
          {field: 'broker', title: 'Broker', edit: 'text', width:150},
          {field: 'topic', title: 'Topic', edit: 'text', width:200},
          {field: 'qos', title: 'Qos', edit: 'text', width:60},
          {field: 'encryption', title: 'Encryption', edit: 'text', width: 100},
          {field: 'protocol_file_path', title: 'ProtocalFile', edit: 'text', width: 200},
          {field: 'proto_topic_file_path', title: 'PtPath', edit: 'text', width: 200},
          {field: '_id', title: 'id', width: 1}
        ]],
        done: () => {
            $(".layui-table-box").find("[data-field='_id']").css("display","none")
        }
    })
}


init()

table.on('toolbar(sst_filter)', async(obj) => {
    const checkStatus = table.checkStatus(obj.config.id)
    let data = checkStatus.data
    switch(obj.event){
      case 'deleteSub':
        data.forEach(d => storage.deleteSub(d._id))
        init()
        layer.msg('删除成功', {icon: 1})
      break

      case 'openSub':
        ipcRenderer.send('open_sub', data, 'y')
      break
    }
})

//监听单元格编辑
table.on('edit(sst_filter)', obj => {
    let value = obj.value, data = obj.data, field = obj.field
    let newField = {}
    newField[field] = value
    storage.updateSubById({_id: data._id}, {$set: newField})
    // layer.msg('[ID: '+ data.note +'] ' + field + ' 字段更改为：'+ value)
    layer.msg('更改已保存')
})
