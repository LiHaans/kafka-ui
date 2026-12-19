import React from 'react';
import { screen } from '@testing-library/dom';
import { render, WithRoute } from 'lib/testHelpers';
import { clusterBrokerConfigsPath } from 'lib/paths';
import { useBrokerConfig } from 'lib/hooks/api/brokers';
import { brokerConfigPayload } from 'lib/fixtures/brokers';
import Configs from 'components/Brokers/Broker/Configs/Configs';
import userEvent from '@testing-library/user-event';

const clusterName = 'Cluster_Name';
const brokerId = 'Broker_Id';

jest.mock('lib/hooks/api/brokers', () => ({
  useBrokerConfig: jest.fn(),
  useUpdateBrokerConfigByName: jest.fn(),
}));

describe('Configs', () => {
  const renderComponent = () => {
    const path = clusterBrokerConfigsPath(clusterName, brokerId);
    return render(
      <WithRoute path={clusterBrokerConfigsPath()}>
        <Configs />
      </WithRoute>,
      { initialEntries: [path] }
    );
  };

  beforeEach(() => {
    (useBrokerConfig as jest.Mock).mockImplementation(() => ({
      data: brokerConfigPayload,
    }));
    renderComponent();
  });

  it('renders configs table', async () => {
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByRole('row').length).toEqual(
      brokerConfigPayload.length + 1
    );
  });

  it('updates textbox value', async () => {
    await userEvent.click(screen.getAllByLabelText('编辑配置')[0]);

    const textbox = screen.getByLabelText('配置值');
    expect(textbox).toBeInTheDocument();
    expect(textbox).toHaveValue('producer');

    await userEvent.type(textbox, 'new value');

    expect(
      screen.getByRole('button', { name: '保存配置' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '取消编辑' })
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '保存配置' }));

    expect(screen.getByText('确认修改此值？')).toBeInTheDocument();
  });
});
