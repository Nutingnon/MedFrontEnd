import React, { useState, useEffect, useRef } from 'react';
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
  message,
  Tooltip,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
  DownloadOutlined,
  EyeOutlined,
} from '@ant-design/icons';

const { Title, Text } = Typography;

const UploadManagement = () => {
  const [data, setData] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, running, paused, completed
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [realTimeData, setRealTimeData] = useState({
    totalCount: 0,
    successCount: 0,
    failedCount: 0,
    currentBatch: 1,
    estimatedTime: 0,
  });

  // 使用ref来管理上传状态，避免闭包问题
  const uploadingRef = useRef(false);
  const timeoutRefs = useRef([]); // 改为数组存储多个定时器

  const columns = [
    {
      title: '序号',
      key: 'index',
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: '物资编码',
      dataIndex: 'materialCode',
      key: 'materialCode',
      width: 120,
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
      ellipsis: true,
    },
    {
      title: '上传状态',
      dataIndex: 'uploadStatus',
      key: 'uploadStatus',
      width: 120,
      render: (status) => {
        const statusMap = {
          pending: { color: 'default', text: '等待中', icon: null },
          uploading: { color: 'processing', text: '上传中', icon: <SyncOutlined spin /> },
          success: { color: 'success', text: '成功', icon: <CheckCircleOutlined /> },
          failed: { color: 'error', text: '失败', icon: <CloseCircleOutlined /> },
        };
        const config = statusMap[status] || statusMap.pending;
        return (
          <Tag color={config.color} icon={config.icon}>
            {config.text}
          </Tag>
        );
      },
    },
    {
      title: '上传时间',
      dataIndex: 'uploadTime',
      key: 'uploadTime',
      width: 150,
    },
    {
      title: '失败原因',
      dataIndex: 'errorMessage',
      key: 'errorMessage',
      width: 200,
      ellipsis: {
        showTitle: false,
      },
      render: (text) =>
        text ? (
          <Tooltip title={text}>
            <Text type="danger">{text}</Text>
          </Tooltip>
        ) : (
          '-'
        ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => showDetail(record)}
          >
            详情
          </Button>
          {record.uploadStatus === 'failed' && (
            <Button
              size="small"
              type="link"
              onClick={() => retryUpload(record)}
            >
              重试
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach(timeoutId => {
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
      });
      timeoutRefs.current = [];
    };
  }, []);

  // 模拟初始数据（校验通过的数据）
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
        uploadStatus: 'pending',
        uploadTime: '',
        errorMessage: '',
      },
      {
        key: '2',
        materialCode: 'YC004',
        networkSerialNumber: 'HW2024004',
        supplier: '迈瑞医疗设备有限公司',
        materialName: '心电监护仪',
        specification: 'BeneView T5',
        unit: '台',
        quantity: 5,
        price: 85000,
        uploadStatus: 'pending',
        uploadTime: '',
        errorMessage: '',
      },
      {
        key: '3',
        materialCode: 'YC005',
        networkSerialNumber: 'HW2024005',
        supplier: '西门子医疗器械有限公司',
        materialName: 'CT造影剂',
        specification: '100ml/瓶',
        unit: '瓶',
        quantity: 200,
        price: 120,
        uploadStatus: 'pending',
        uploadTime: '',
        errorMessage: '',
      },
    ];
    setData(mockData);
    setRealTimeData({
      totalCount: mockData.length,
      successCount: 0,
      failedCount: 0,
      currentBatch: 1,
      estimatedTime: mockData.length * 2, // 预估每条2秒
    });
  }, []);

  // 开始上传
  const startUpload = () => {
    uploadingRef.current = true;
    setUploadStatus('running');
    setUploadProgress(0);
    
    // 清空之前的定时器
    timeoutRefs.current = [];
    
    // 重置所有数据状态和统计
    setData(prevData => 
      prevData.map(item => ({
        ...item,
        uploadStatus: 'pending',
        uploadTime: '',
        errorMessage: '',
      }))
    );
    
    setRealTimeData(prev => ({
      ...prev,
      successCount: 0,
      failedCount: 0,
      currentBatch: 1,
    }));
    
    // 开始上传流程
    uploadAllItems();
  };

  // 暂停上传
  const pauseUpload = () => {
    uploadingRef.current = false;
    setUploadStatus('paused');
    
    // 清除所有定时器
    timeoutRefs.current.forEach(timeoutId => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    });
    timeoutRefs.current = [];
    
    message.info('上传已暂停');
  };

  // 继续上传
  const resumeUpload = () => {
    uploadingRef.current = true;
    setUploadStatus('running');
    uploadAllItems();
  };

  // 批量上传所有数据
  const uploadAllItems = () => {
    // 检查是否应该继续上传
    if (!uploadingRef.current) {
      return;
    }

    setData(currentData => {
      const pendingItems = currentData.filter(item => item.uploadStatus === 'pending');
      
      // 如果没有待上传的项目，完成上传
      if (pendingItems.length === 0) {
        uploadingRef.current = false;
        setUploadStatus('completed');
        message.success('批量上传完成！');
        return currentData;
      }

      // 将所有待上传的项目设置为上传中状态
      const updatedData = currentData.map(item =>
        item.uploadStatus === 'pending'
          ? { ...item, uploadStatus: 'uploading' }
          : item
      );

      // 批量模拟上传过程 - 所有项目同时开始上传
      pendingItems.forEach((itemToUpload, index) => {
        const timeoutId = setTimeout(() => {
          // 再次检查是否应该继续（用户可能在此期间暂停了）
          if (!uploadingRef.current) {
            return;
          }

          const isSuccess = Math.random() > 0.2; // 80% 成功率
          const now = new Date().toLocaleString();

          setData(prevData => {
            const newData = prevData.map(item =>
              item.key === itemToUpload.key
                ? {
                    ...item,
                    uploadStatus: isSuccess ? 'success' : 'failed',
                    uploadTime: now,
                    errorMessage: isSuccess ? '' : '医保平台连接超时，请重试',
                  }
                : item
            );

            // 更新统计数据
            setRealTimeData(prev => ({
              ...prev,
              successCount: isSuccess ? prev.successCount + 1 : prev.successCount,
              failedCount: isSuccess ? prev.failedCount : prev.failedCount + 1,
            }));

            // 计算并更新进度
            const totalCompleted = newData.filter(d => 
              d.uploadStatus === 'success' || d.uploadStatus === 'failed'
            ).length;
            const progressPercent = Math.round((totalCompleted / newData.length) * 100);
            setUploadProgress(progressPercent);

            // 检查是否所有项目都已完成
            const remainingUploading = newData.filter(d => d.uploadStatus === 'uploading');
            if (remainingUploading.length === 0 && uploadingRef.current) {
              uploadingRef.current = false;
              setUploadStatus('completed');
              message.success('批量上传完成！');
            }

            return newData;
          });
        }, 1000 + (index * 200)); // 每个项目延迟200ms开始，模拟并发上传但略有间隔
        
        // 保存定时器ID
        timeoutRefs.current.push(timeoutId);
      });

      return updatedData;
    });
  };

  // 重试单条记录
  const retryUpload = (record) => {
    setData(prevData =>
      prevData.map(item =>
        item.key === record.key
          ? { ...item, uploadStatus: 'uploading', errorMessage: '' }
          : item
      )
    );

    setTimeout(() => {
      const isSuccess = Math.random() > 0.3; // 重试70%成功率
      const now = new Date().toLocaleString();

      setData(prevData =>
        prevData.map(item =>
          item.key === record.key
            ? {
                ...item,
                uploadStatus: isSuccess ? 'success' : 'failed',
                uploadTime: now,
                errorMessage: isSuccess ? '' : '网络连接不稳定，请稍后重试',
              }
            : item
        )
      );

      if (isSuccess) {
        message.success('重试上传成功');
        setRealTimeData(prev => ({
          ...prev,
          successCount: prev.successCount + 1,
          failedCount: prev.failedCount - 1,
        }));
      } else {
        message.error('重试失败，请检查网络连接');
      }
    }, 2000);
  };

  // 显示详情
  const showDetail = (record) => {
    setSelectedRecord(record);
    setDetailModalVisible(true);
  };

  // 下载结果报告
  const downloadReport = () => {
    message.success('结果报告下载成功');
  };

  const successCount = data.filter(item => item.uploadStatus === 'success').length;
  const failedCount = data.filter(item => item.uploadStatus === 'failed').length;
  const pendingCount = data.filter(item => item.uploadStatus === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <Title level={2}>上传管理</Title>
        <Text type="secondary">
          将校验通过的数据批量上传到医保药械平台
        </Text>
      </div>

      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        {/* 上传进度和统计 */}
        <Card title="上传进度" className="content-card">
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Statistic title="总数量" value={data.length} />
            </Col>
            <Col span={6}>
              <Statistic title="成功" value={successCount} valueStyle={{ color: '#3f8600' }} />
            </Col>
            <Col span={6}>
              <Statistic title="失败" value={failedCount} valueStyle={{ color: '#cf1322' }} />
            </Col>
            <Col span={6}>
              <Statistic title="等待中" value={pendingCount} />
            </Col>
          </Row>

          <div style={{ marginTop: 16 }}>
            {uploadStatus !== 'idle' && (
              <Progress
                percent={uploadProgress}
                status={uploadStatus === 'running' ? 'active' : uploadStatus === 'completed' ? 'success' : 'normal'}
                showInfo
              />
            )}
          </div>

          <div style={{ marginTop: 16 }}>
            <Space>
              {uploadStatus === 'idle' || uploadStatus === 'completed' ? (
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={startUpload}
                  disabled={data.length === 0}
                >
                  开始上传
                </Button>
              ) : uploadStatus === 'running' ? (
                <Button
                  icon={<PauseCircleOutlined />}
                  onClick={pauseUpload}
                >
                  暂停上传
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<PlayCircleOutlined />}
                  onClick={resumeUpload}
                >
                  继续上传
                </Button>
              )}

              <Button
                icon={<DownloadOutlined />}
                onClick={downloadReport}
                disabled={successCount === 0 && failedCount === 0}
              >
                下载报告
              </Button>
            </Space>
          </div>
        </Card>

        {/* 上传配置 */}
        <Card title="上传配置" className="content-card">
          <Alert
            message="上传配置说明"
            description={
              <div>
                <p>批量上传：一次性上传所有校验通过的数据</p>
                <p>并发处理：多条数据同时上传，每条间隔200ms启动</p>
                <p>重试机制：失败数据支持单条重试</p>
                <p>实时监控：WebSocket 实时推送上传状态</p>
              </div>
            }
            type="info"
            showIcon
          />
        </Card>

        {/* 上传详情表格 */}
        <Card title="上传详情" className="content-card">
          <Table
            columns={columns}
            dataSource={data}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
            scroll={{ x: 1000 }}
          />
        </Card>

        {/* 实时状态 */}
        {uploadStatus === 'running' && (
          <Card title="实时状态" className="content-card">
            <Alert
              message={
                <div>
                  <Text strong>正在上传中...</Text>
                  <br />
                  <Text>当前批次：第 {realTimeData.currentBatch} 批</Text>
                  <br />
                  <Text>预计剩余时间：{Math.max(0, (pendingCount * 2))} 秒</Text>
                </div>
              }
              type="info"
              showIcon
            />
          </Card>
        )}
      </Space>

      {/* 详情弹窗 */}
      <Modal
        title="上传详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
        ]}
        width={600}
      >
        {selectedRecord && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div>
              <Text strong>基本信息：</Text>
              <p>物资编码：{selectedRecord.materialCode}</p>
              <p>挂网流水号：{selectedRecord.networkSerialNumber}</p>
              <p>物资名称：{selectedRecord.materialName}</p>
              <p>供货单位：{selectedRecord.supplier}</p>
              <p>采购数量：{selectedRecord.quantity} {selectedRecord.unit}</p>
              <p>计划价格：¥{selectedRecord.price}</p>
            </div>
            <div>
              <Text strong>上传状态：</Text>
              <p>
                状态：
                {selectedRecord.uploadStatus === 'success' && (
                  <Tag color="green" icon={<CheckCircleOutlined />}>上传成功</Tag>
                )}
                {selectedRecord.uploadStatus === 'failed' && (
                  <Tag color="red" icon={<CloseCircleOutlined />}>上传失败</Tag>
                )}
                {selectedRecord.uploadStatus === 'uploading' && (
                  <Tag color="processing" icon={<SyncOutlined spin />}>上传中</Tag>
                )}
                {selectedRecord.uploadStatus === 'pending' && (
                  <Tag color="default">等待中</Tag>
                )}
              </p>
              <p>上传时间：{selectedRecord.uploadTime || '未上传'}</p>
              {selectedRecord.errorMessage && (
                <p>失败原因：<Text type="danger">{selectedRecord.errorMessage}</Text></p>
              )}
            </div>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default UploadManagement;
