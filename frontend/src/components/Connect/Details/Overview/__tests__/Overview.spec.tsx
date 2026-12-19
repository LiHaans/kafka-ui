import React from 'react';
import Overview from 'components/Connect/Details/Overview/Overview';
import { connector, tasks } from 'lib/fixtures/kafkaConnect';
import { fireEvent, screen } from '@testing-library/react';
import { render } from 'lib/testHelpers';
import { ConnectorState } from 'generated-sources';

describe('概览', () => {
  describe('when connector is loaded', () => {
    it('renders metrics', () => {
      render(<Overview tasks={tasks} connector={connector} />);

      expect(screen.getByText('工作节点')).toBeInTheDocument();
      expect(
        screen.getByText(connector.status.workerId as string)
      ).toBeInTheDocument();

      expect(screen.getByText('类型')).toBeInTheDocument();
      expect(
        screen.getByText(connector.config['connector.class'] as string)
      ).toBeInTheDocument();

      expect(screen.getByText('运行中任务')).toBeInTheDocument();
      expect(screen.getByText(2)).toBeInTheDocument();
      expect(screen.getByText('失败任务')).toBeInTheDocument();
      expect(screen.getByText(1)).toBeInTheDocument();
    });

    it('opens modal when FAILED state is clicked and has connector trace', () => {
      const failedConnector = {
        ...connector,
        status: {
          ...connector.status,
          state: ConnectorState.FAILED,
          trace: 'Test error trace',
        },
      };

      render(<Overview tasks={[]} connector={failedConnector} />);

      const stateTag = screen.getByText('失败（FAILED）');
      expect(stateTag).toBeInTheDocument();
      expect(stateTag).toHaveStyle('cursor: pointer');

      fireEvent.click(stateTag);

      expect(screen.getByText('连接器错误详情')).toBeInTheDocument();
      expect(screen.getByText('Test error trace')).toBeInTheDocument();
    });

    it('does not open modal when FAILED state is clicked but no trace info', () => {
      const failedConnector = {
        ...connector,
        status: {
          ...connector.status,
          state: ConnectorState.FAILED,
          // No trace info
        },
      };

      render(<Overview tasks={[]} connector={failedConnector} />);

      const stateTag = screen.getByText('失败（FAILED）');
      expect(stateTag).toBeInTheDocument();
      expect(stateTag).toHaveStyle('cursor: default');

      fireEvent.click(stateTag);

      expect(screen.queryByText('连接器错误详情')).not.toBeInTheDocument();
    });

    it('closes modal when close button is clicked', () => {
      const failedConnector = {
        ...connector,
        status: {
          ...connector.status,
          state: ConnectorState.FAILED,
          trace: 'Test error trace',
        },
      };

      render(<Overview tasks={[]} connector={failedConnector} />);

      const stateTag = screen.getByText('失败（FAILED）');
      fireEvent.click(stateTag);

      expect(screen.getByText('连接器错误详情')).toBeInTheDocument();

      const closeButton = screen.getByText('关闭');
      fireEvent.click(closeButton);

      expect(screen.queryByText('连接器错误详情')).not.toBeInTheDocument();
    });
  });
});
