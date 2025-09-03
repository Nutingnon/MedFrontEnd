import React, { useState } from 'react';
import {
  Card,
  Button,
  Upload,
  Table,
  message,
  Space,
  Typography,
  Divider,
  Alert,
  Progress,
  Tag,
} from 'antd';
import {
  InboxOutlined,
  DownloadOutlined,
  SyncOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import * as XLSX from 'xlsx';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const DataManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fetchStatus, setFetchStatus] = useState('idle'); // idle, loading, success, error

  // 模拟HRP数据字段
  const columns = [
    {
      title: '物资编码',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 120,
    },
    {
      title: '挂网流水号',
      dataIndex: 'networkSerialNumber',
      key: 'networkSerialNumber',
      width: 140,
    },
    {
      title: '供货单位',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 200,
    },
    {
      title: '物资名称',
      dataIndex: 'materialName',
      key: 'materialName',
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
      title: '采购数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'right',
    },
    {
      title: '计划价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      align: 'right',
      render: (value) => `¥${value}`,
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      width: 120,
    },
    {
      title: '负责人',
      dataIndex: 'responsible',
      key: 'responsible',
      width: 100,
    },
  ];

  // 模拟从HRP系统获取数据
  const fetchFromHRP = async () => {
    setLoading(true);
    setFetchStatus('loading');
    setProgress(0);

    // 模拟数据获取进度
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    setTimeout(() => {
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
        },
      ];

      setData(mockData);
      setLoading(false);
      setFetchStatus('success');
      message.success('HRP数据获取成功！');
    }, 2000);
  };

  // 处理文件上传
  const handleFileUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // 转换数据格式
        const formattedData = jsonData.map((item, index) => ({
          key: String(index + 1),
          materialCode: item['物资编码'] || '',
          networkSerialNumber: item['挂网流水号'] || '',
          supplier: item['供货单位'] || '',
          materialName: item['物资名称'] || '',
          specification: item['规格型号'] || '',
          unit: item['计价单位'] || '',
          quantity: item['采购数量'] || 0,
          price: item['计划价格'] || 0,
          brand: item['品牌'] || '',
          responsible: item['负责人'] || '',
        }));

        setData(formattedData);
        message.success(`成功导入 ${formattedData.length} 条数据`);
      } catch (error) {
        message.error('文件解析失败，请检查文件格式');
      }
    };
    reader.readAsBinaryString(file);
    return false; // 阻止自动上传
  };

  // 下载模板
  const downloadTemplate = () => {
    const templateData = [
      {
        '物资编码': 'YC001',
        '挂网流水号': 'HW2024001',
        '供货单位': '示例供应商',
        '物资名称': '示例医疗器材',
        '规格型号': '规格示例',
        '计价单位': '个',
        '采购数量': 100,
        '计划价格': 50,
        '品牌': '示例品牌',
        '负责人': '张三',
      },
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'HRP数据模板');
    XLSX.writeFile(wb, 'HRP数据导入模板.xlsx');
    message.success('模板下载成功');
  };

  return (
    <div>
      <div className="page-header">
        <Title level={2}>数据管理</Title>
        <Text type="secondary">
          从HRP系统获取入库数据或上传本地Excel/CSV文件进行数据导入
        </Text>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 数据获取区域 */}
        <Card title="数据获取" className="content-card">
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Alert
              message="支持三种数据获取方式"
              description="1. 从HRP系统自动拉取（标准接口/数据库直连） 2. 上传Excel文件 3. 上传CSV文件"
              type="info"
              showIcon
            />

            <Space size="middle">
              <Button
                type="primary"
                icon={<SyncOutlined />}
                onClick={fetchFromHRP}
                loading={loading}
              >
                从HRP系统获取数据
              </Button>
              <Button icon={<DownloadOutlined />} onClick={downloadTemplate}>
                下载导入模板
              </Button>
            </Space>

            {fetchStatus === 'loading' && (
              <div className="progress-container">
                <Text>正在从HRP系统获取数据...</Text>
                <Progress percent={progress} status="active" />
              </div>
            )}

            <Divider>或</Divider>

            <Dragger
              accept=".xlsx,.xls,.csv"
              beforeUpload={handleFileUpload}
              showUploadList={false}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
              <p className="ant-upload-hint">
                支持 Excel (.xlsx, .xls) 和 CSV 文件格式
              </p>
            </Dragger>
          </Space>
        </Card>

        {/* 数据预览区域 */}
        {data.length > 0 && (
          <Card
            title={
              <Space>
                <span>数据预览</span>
                <Tag color="blue">{data.length} 条记录</Tag>
                {fetchStatus === 'success' && (
                  <Tag color="green" icon={<CheckCircleOutlined />}>
                    获取成功
                  </Tag>
                )}
              </Space>
            }
            className="content-card"
          >
            <Table
              columns={columns}
              dataSource={data}
              scroll={{ x: 1400 }}
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
            />
          </Card>
        )}

        {data.length > 0 && (
          <Card className="content-card">
            <Space>
              <Button type="primary" size="large">
                开始数据校验
              </Button>
              <Text type="secondary">
                数据获取完成，可以进入下一步进行数据校验
              </Text>
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
};

export default DataManagement;
