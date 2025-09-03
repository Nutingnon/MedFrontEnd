import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Typography,
  Tag,
  DatePicker,
  Select,
  Input,
  Modal,
  Descriptions,
  message,
  Row,
  Col,
  Statistic,
  Tooltip,
} from 'antd';
import {
  SearchOutlined,
  DownloadOutlined,
  EyeOutlined,
  ReloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search } = Input;

const HistoryRecord = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: null,
    status: '',
    operator: '',
    searchText: '',
  });

  const columns = [
    {
      title: '任务ID',
      dataIndex: 'taskId',
      key: 'taskId',
      width: 120,
    },
    {
      title: '操作时间',
      dataIndex: 'operationTime',
      key: 'operationTime',
      width: 180,
      sorter: (a, b) => new Date(a.operationTime) - new Date(b.operationTime),
    },
    {
      title: '操作人',
      dataIndex: 'operator',
      key: 'operator',
      width: 100,
    },
    {
      title: '操作类型',
      dataIndex: 'operationType',
      key: 'operationType',
      width: 120,
      render: (type) => {
        const typeMap = {
          'data_fetch': { color: 'blue', text: '数据获取' },
          'validation': { color: 'orange', text: '数据校验' },
          'upload': { color: 'green', text: '数据上传' },
          'retry': { color: 'purple', text: '重试上传' },
        };
        const config = typeMap[type] || { color: 'default', text: type };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '数据量',
      dataIndex: 'dataCount',
      key: 'dataCount',
      width: 100,
      align: 'right',
    },
    {
      title: '成功/失败',
      key: 'result',
      width: 120,
      render: (_, record) => (
        <Space>
          <Text style={{ color: '#52c41a' }}>{record.successCount}</Text>
          <Text>/</Text>
          <Text style={{ color: '#ff4d4f' }}>{record.failedCount}</Text>
        </Space>
      ),
    },
    {
      title: '执行状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => {
        const statusMap = {
          'completed': { color: 'success', text: '已完成' },
          'failed': { color: 'error', text: '执行失败' },
          'running': { color: 'processing', text: '执行中' },
          'cancelled': { color: 'default', text: '已取消' },
        };
        const config = statusMap[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '耗时',
      dataIndex: 'duration',
      key: 'duration',
      width: 100,
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <Tooltip title={text}>
          {text || '-'}
        </Tooltip>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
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
            icon={<DownloadOutlined />}
            onClick={() => downloadFiles(record)}
          >
            下载
          </Button>
          {record.status === 'failed' && record.operationType === 'upload' && (
            <Button
              size="small"
              type="link"
              icon={<ReloadOutlined />}
              onClick={() => retryTask(record)}
            >
              重试
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 模拟历史数据
  useEffect(() => {
    const mockData = [
      {
        key: '1',
        taskId: 'TASK-20241229-001',
        operationTime: '2024-12-29 14:30:15',
        operator: '张三',
        operationType: 'upload',
        dataCount: 150,
        successCount: 145,
        failedCount: 5,
        status: 'completed',
        duration: '8分32秒',
        remark: '部分数据因网络问题上传失败',
        files: ['原始数据.xlsx', '成功数据.xlsx', '失败数据.xlsx', '操作日志.txt'],
      },
      {
        key: '2',
        taskId: 'TASK-20241229-002',
        operationTime: '2024-12-29 10:15:30',
        operator: '李四',
        operationType: 'validation',
        dataCount: 200,
        successCount: 180,
        failedCount: 20,
        status: 'completed',
        duration: '5分18秒',
        remark: '规格型号不一致的数据较多',
        files: ['校验结果.xlsx', '差异报表.xlsx'],
      },
      {
        key: '3',
        taskId: 'TASK-20241228-001',
        operationTime: '2024-12-28 16:45:22',
        operator: '王五',
        operationType: 'data_fetch',
        dataCount: 320,
        successCount: 320,
        failedCount: 0,
        status: 'completed',
        duration: '2分45秒',
        remark: 'HRP系统数据获取正常',
        files: ['HRP原始数据.xlsx'],
      },
      {
        key: '4',
        taskId: 'TASK-20241228-002',
        operationTime: '2024-12-28 09:20:10',
        operator: '赵六',
        operationType: 'upload',
        dataCount: 80,
        successCount: 65,
        failedCount: 15,
        status: 'failed',
        duration: '12分05秒',
        remark: '医保平台维护导致批量上传失败',
        files: ['失败数据.xlsx', '错误日志.txt'],
      },
      {
        key: '5',
        taskId: 'TASK-20241227-001',
        operationTime: '2024-12-27 11:30:45',
        operator: '张三',
        operationType: 'retry',
        dataCount: 15,
        successCount: 12,
        failedCount: 3,
        status: 'completed',
        duration: '3分20秒',
        remark: '重试昨日失败数据',
        files: ['重试结果.xlsx'],
      },
    ];

    setData(mockData);
    setFilteredData(mockData);
  }, []);

  // 显示详情
  const showDetail = (record) => {
    setSelectedRecord(record);
    setDetailModalVisible(true);
  };

  // 下载文件
  const downloadFiles = (record) => {
    Modal.info({
      title: '下载文件',
      content: (
        <div>
          <p>可下载的文件：</p>
          <ul>
            {record.files.map((file, index) => (
              <li key={index}>
                <Button type="link" icon={<FileTextOutlined />}>
                  {file}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ),
      width: 500,
    });
  };

  // 重试任务
  const retryTask = (record) => {
    Modal.confirm({
      title: '确认重试',
      content: `确认要重试任务 ${record.taskId} 吗？将重新执行失败的 ${record.failedCount} 条数据。`,
      onOk() {
        message.success('重试任务已提交，请在上传管理页面查看进度');
      },
    });
  };

  // 应用筛选
  const applyFilters = () => {
    let filtered = [...data];

    // 日期范围筛选
    if (filters.dateRange && filters.dateRange.length === 2) {
      const [start, end] = filters.dateRange;
      filtered = filtered.filter(item => {
        const itemDate = dayjs(item.operationTime);
        return itemDate.isAfter(start.startOf('day')) && itemDate.isBefore(end.endOf('day'));
      });
    }

    // 状态筛选
    if (filters.status) {
      filtered = filtered.filter(item => item.status === filters.status);
    }

    // 操作人筛选
    if (filters.operator) {
      filtered = filtered.filter(item => item.operator.includes(filters.operator));
    }

    // 文本搜索
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(item =>
        item.taskId.toLowerCase().includes(searchLower) ||
        item.remark.toLowerCase().includes(searchLower)
      );
    }

    setFilteredData(filtered);
  };

  // 重置筛选
  const resetFilters = () => {
    setFilters({
      dateRange: null,
      status: '',
      operator: '',
      searchText: '',
    });
    setFilteredData(data);
  };

  // 统计数据
  const stats = {
    totalTasks: data.length,
    completedTasks: data.filter(item => item.status === 'completed').length,
    failedTasks: data.filter(item => item.status === 'failed').length,
    totalDataCount: data.reduce((sum, item) => sum + item.dataCount, 0),
    totalSuccessCount: data.reduce((sum, item) => sum + item.successCount, 0),
  };

  return (
    <div>
      <div className="page-header">
        <Title level={2}>历史记录</Title>
        <Text type="secondary">
          查看历史操作记录、下载相关文件、重试失败任务
        </Text>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 统计概览 */}
        <Card title="统计概览" className="content-card">
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Statistic title="总任务数" value={stats.totalTasks} />
            </Col>
            <Col span={6}>
              <Statistic 
                title="成功任务" 
                value={stats.completedTasks} 
                valueStyle={{ color: '#3f8600' }} 
              />
            </Col>
            <Col span={6}>
              <Statistic 
                title="失败任务" 
                value={stats.failedTasks} 
                valueStyle={{ color: '#cf1322' }} 
              />
            </Col>
            <Col span={6}>
              <Statistic title="处理数据总量" value={stats.totalDataCount} />
            </Col>
          </Row>
        </Card>

        {/* 筛选条件 */}
        <Card title="筛选条件" className="content-card">
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Text strong>操作时间：</Text>
              <RangePicker
                style={{ width: '100%' }}
                value={filters.dateRange}
                onChange={(dates) => setFilters({ ...filters, dateRange: dates })}
              />
            </Col>
            <Col span={4}>
              <Text strong>执行状态：</Text>
              <Select
                style={{ width: '100%' }}
                placeholder="选择状态"
                value={filters.status}
                onChange={(value) => setFilters({ ...filters, status: value })}
                allowClear
              >
                <Option value="completed">已完成</Option>
                <Option value="failed">执行失败</Option>
                <Option value="running">执行中</Option>
                <Option value="cancelled">已取消</Option>
              </Select>
            </Col>
            <Col span={4}>
              <Text strong>操作人：</Text>
              <Input
                placeholder="输入操作人"
                value={filters.operator}
                onChange={(e) => setFilters({ ...filters, operator: e.target.value })}
              />
            </Col>
            <Col span={6}>
              <Text strong>关键词：</Text>
              <Search
                placeholder="搜索任务ID或备注"
                value={filters.searchText}
                onChange={(e) => setFilters({ ...filters, searchText: e.target.value })}
                onSearch={applyFilters}
              />
            </Col>
            <Col span={4}>
              <div style={{ paddingTop: 22 }}>
                <Space>
                  <Button type="primary" icon={<SearchOutlined />} onClick={applyFilters}>
                    筛选
                  </Button>
                  <Button onClick={resetFilters}>
                    重置
                  </Button>
                </Space>
              </div>
            </Col>
          </Row>
        </Card>

        {/* 历史记录表格 */}
        <Card title={`历史记录 (${filteredData.length}/${data.length})`} className="content-card">
          <Table
            columns={columns}
            dataSource={filteredData}
            scroll={{ x: 1400 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>
      </Space>

      {/* 详情弹窗 */}
      <Modal
        title="任务详情"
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
          <Descriptions bordered column={2}>
            <Descriptions.Item label="任务ID" span={2}>
              {selectedRecord.taskId}
            </Descriptions.Item>
            <Descriptions.Item label="操作时间">
              {selectedRecord.operationTime}
            </Descriptions.Item>
            <Descriptions.Item label="操作人">
              {selectedRecord.operator}
            </Descriptions.Item>
            <Descriptions.Item label="操作类型">
              {selectedRecord.operationType === 'data_fetch' && '数据获取'}
              {selectedRecord.operationType === 'validation' && '数据校验'}
              {selectedRecord.operationType === 'upload' && '数据上传'}
              {selectedRecord.operationType === 'retry' && '重试上传'}
            </Descriptions.Item>
            <Descriptions.Item label="执行状态">
              {selectedRecord.status === 'completed' && <Tag color="success">已完成</Tag>}
              {selectedRecord.status === 'failed' && <Tag color="error">执行失败</Tag>}
              {selectedRecord.status === 'running' && <Tag color="processing">执行中</Tag>}
              {selectedRecord.status === 'cancelled' && <Tag color="default">已取消</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="数据量">
              {selectedRecord.dataCount}
            </Descriptions.Item>
            <Descriptions.Item label="执行耗时">
              {selectedRecord.duration}
            </Descriptions.Item>
            <Descriptions.Item label="成功数量">
              <Text style={{ color: '#52c41a' }}>{selectedRecord.successCount}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="失败数量">
              <Text style={{ color: '#ff4d4f' }}>{selectedRecord.failedCount}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>
              {selectedRecord.remark || '无'}
            </Descriptions.Item>
            <Descriptions.Item label="生成文件" span={2}>
              <Space wrap>
                {selectedRecord.files.map((file, index) => (
                  <Button
                    key={index}
                    size="small"
                    type="link"
                    icon={<FileTextOutlined />}
                  >
                    {file}
                  </Button>
                ))}
              </Space>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default HistoryRecord;
