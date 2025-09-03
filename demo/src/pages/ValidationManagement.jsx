import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Tag,
  Progress,
  Alert,
  Modal,
  Input,
  message,
  Tooltip,
  Switch,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  EditOutlined,
  EyeOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ValidationManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [validationStatus, setValidationStatus] = useState('idle'); // idle, loading, completed
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // 模拟单位组配置
  const unitGroups = [
    ['个', '只', '支', '片'],
    ['包', '套', '盒'],
    ['瓶', '袋'],
    ['米', 'm'],
  ];

  const columns = [
    {
      title: '物资编码',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 120,
      fixed: 'left',
    },
    {
      title: '挂网流水号',
      dataIndex: 'networkSerialNumber',
      key: 'networkSerialNumber',
      width: 140,
    },
    {
      title: '物资名称',
      dataIndex: 'materialName',
      key: 'materialName',
      width: 180,
    },
    {
      title: '供货单位',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 180,
    },
    {
      title: '规格型号',
      dataIndex: 'specification',
      key: 'specification',
      width: 150,
    },
    {
      title: '计价单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 100,
    },
    {
      title: '校验结果',
      dataIndex: 'validationResult',
      key: 'validationResult',
      width: 120,
      render: (status, record) => {
        if (status === '通过') {
          return <Tag color="green" icon={<CheckCircleOutlined />}>通过</Tag>;
        } else if (status === '不通过') {
          return <Tag color="red" icon={<CloseCircleOutlined />}>不通过</Tag>;
        } else {
          return <Tag color="default">待校验</Tag>;
        }
      },
    },
    {
      title: '校验备注',
      dataIndex: 'validationRemark',
      key: 'validationRemark',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <Tooltip placement="topLeft" title={text}>
          {text}
        </Tooltip>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => showDetail(record)}
          >
            详情
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => editRecord(record)}
            disabled={record.validationResult === '通过'}
          >
            修改
          </Button>
        </Space>
      ),
    },
  ];

  // 模拟初始数据
  useEffect(() => {
    const mockData = [
      {
        key: '1',
        materialCode: 'YC001',
        networkSerialNumber: 'HW2024001',
        supplier: '强生医疗器材有限公司',
        materialName: '一次性注射器',
        specification: '5ml',
        unit: '支',
        quantity: 1000,
        price: 2.5,
        brand: '强生',
        responsible: '张三',
        validationResult: '待校验',
        validationRemark: '',
      },
      {
        key: '2',
        materialCode: 'YC002',
        networkSerialNumber: 'HW2024002',
        supplier: '美敦力医疗用品公司',
        materialName: '心脏支架',
        specification: '3.0×18mm',
        unit: '个',
        quantity: 50,
        price: 12800,
        brand: '美敦力',
        responsible: '李四',
        validationResult: '待校验',
        validationRemark: '',
      },
      {
        key: '3',
        materialCode: 'YC003',
        networkSerialNumber: 'HW2024003',
        supplier: '雅培诊断产品有限公司',
        materialName: '血糖试纸',
        specification: '50片/盒',
        unit: '盒',
        quantity: 200,
        price: 85,
        brand: '雅培',
        responsible: '王五',
        validationResult: '待校验',
        validationRemark: '',
      },
    ];
    setData(mockData);
  }, []);

  // 模拟校验过程
  const startValidation = async () => {
    setLoading(true);
    setValidationStatus('loading');
    setProgress(0);

    // 模拟校验进度
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 15;
      });
    }, 300);

    setTimeout(() => {
      // 模拟校验结果
      const validatedData = data.map((item, index) => {
        let result, remark;
        
        if (index === 0) {
          result = '通过';
          remark = '供货单位、物资名称、规格型号、计价单位均与医保平台数据一致';
        } else if (index === 1) {
          result = '不通过';
          remark = '规格型号不一致：本地为"3.0×18mm"，医保平台为"3.0*18mm"';
        } else {
          result = '不通过';
          remark = '计价单位不一致：本地为"盒"，医保平台为"包"';
        }

        return {
          ...item,
          validationResult: result,
          validationRemark: remark,
        };
      });

      setData(validatedData);
      setLoading(false);
      setValidationStatus('completed');
      message.success('数据校验完成！');
    }, 2000);
  };

  // 显示详情
  const showDetail = (record) => {
    setSelectedRecord(record);
    setDetailModalVisible(true);
  };

  // 编辑记录
  const editRecord = (record) => {
    setSelectedRecord({ ...record });
    setEditModalVisible(true);
  };

  // 保存编辑
  const saveEdit = () => {
    const updatedData = data.map((item) =>
      item.key === selectedRecord.key ? selectedRecord : item
    );
    setData(updatedData);
    setEditModalVisible(false);
    message.success('修改成功');
  };

  // 统计信息
  const stats = {
    total: data.length,
    passed: data.filter(item => item.validationResult === '通过').length,
    failed: data.filter(item => item.validationResult === '不通过').length,
    pending: data.filter(item => item.validationResult === '待校验').length,
  };

  return (
    <div>
      <div className="page-header">
        <Title level={2}>校验管理</Title>
        <Text type="secondary">
          根据挂网流水号校验供货单位、物资名称、规格型号、计价单位的一致性
        </Text>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 校验配置和统计 */}
        <Card title="校验配置与统计" className="content-card">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Alert
              message="校验规则说明"
              description={
                <div>
                  <p>1. 供货单位：严格匹配医保平台数据</p>
                  <p>2. 物资名称：严格匹配医保平台数据</p>
                  <p>3. 规格型号：基于LLM智能判断相似性</p>
                  <p>4. 计价单位：基于预定义单位组进行匹配</p>
                  <p>当前单位组配置：{unitGroups.map((group, index) => `[${group.join('、')}]`).join(' ')}</p>
                </div>
              }
              type="info"
              showIcon
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space size="large">
                <div>
                  <Text strong>总计：</Text>
                  <Text>{stats.total} 条</Text>
                </div>
                <div>
                  <Text strong>通过：</Text>
                  <Text style={{ color: '#52c41a' }}>{stats.passed} 条</Text>
                </div>
                <div>
                  <Text strong>不通过：</Text>
                  <Text style={{ color: '#ff4d4f' }}>{stats.failed} 条</Text>
                </div>
                <div>
                  <Text strong>待校验：</Text>
                  <Text>{stats.pending} 条</Text>
                </div>
              </Space>

              <Button
                type="primary"
                icon={<SyncOutlined />}
                onClick={startValidation}
                loading={loading}
                disabled={stats.pending === 0}
              >
                开始校验
              </Button>
            </div>

            {validationStatus === 'loading' && (
              <div className="progress-container">
                <Text>正在校验数据，请稍候...</Text>
                <Progress percent={progress} status="active" />
              </div>
            )}
          </Space>
        </Card>

        {/* 校验结果表格 */}
        <Card title="校验结果" className="content-card">
          <Table
            columns={columns}
            dataSource={data}
            scroll={{ x: 1200 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>

        {/* 操作按钮 */}
        {validationStatus === 'completed' && (
          <Card className="content-card">
            <Space>
              <Button type="primary" size="large" disabled={stats.passed === 0}>
                提交上传 ({stats.passed} 条通过数据)
              </Button>
              <Text type="secondary">
                将校验通过的数据提交到上传队列
              </Text>
            </Space>
          </Card>
        )}
      </Space>

      {/* 详情弹窗 */}
      <Modal
        title="校验详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={800}
      >
        {selectedRecord && (
          <div>
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div>
                <Text strong>基本信息：</Text>
                <p>物资编码：{selectedRecord.materialCode}</p>
                <p>挂网流水号：{selectedRecord.networkSerialNumber}</p>
                <p>物资名称：{selectedRecord.materialName}</p>
                <p>供货单位：{selectedRecord.supplier}</p>
              </div>
              <div>
                <Text strong>校验结果：</Text>
                <p>
                  {selectedRecord.validationResult === '通过' ? (
                    <Tag color="green" icon={<CheckCircleOutlined />}>通过</Tag>
                  ) : selectedRecord.validationResult === '不通过' ? (
                    <Tag color="red" icon={<CloseCircleOutlined />}>不通过</Tag>
                  ) : (
                    <Tag color="default">待校验</Tag>
                  )}
                </p>
                <p>备注：{selectedRecord.validationRemark}</p>
              </div>
            </Space>
          </div>
        )}
      </Modal>

      {/* 编辑弹窗 */}
      <Modal
        title="修改校验结果"
        open={editModalVisible}
        onOk={saveEdit}
        onCancel={() => setEditModalVisible(false)}
        width={600}
      >
        {selectedRecord && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Text strong>物资信息：</Text>
              <p>{selectedRecord.materialName} ({selectedRecord.materialCode})</p>
            </div>
            <div>
              <Text strong>校验结果：</Text>
              <Switch
                checked={selectedRecord.validationResult === '通过'}
                onChange={(checked) =>
                  setSelectedRecord({
                    ...selectedRecord,
                    validationResult: checked ? '通过' : '不通过',
                  })
                }
                checkedChildren="通过"
                unCheckedChildren="不通过"
              />
            </div>
            <div>
              <Text strong>备注：</Text>
              <TextArea
                value={selectedRecord.validationRemark}
                onChange={(e) =>
                  setSelectedRecord({
                    ...selectedRecord,
                    validationRemark: e.target.value,
                  })
                }
                rows={4}
                placeholder="请输入修改原因或备注"
              />
            </div>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default ValidationManagement;
