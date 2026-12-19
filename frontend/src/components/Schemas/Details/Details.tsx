import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClusterSubjectParam,
  clusterSchemaEditPageRelativePath,
  clusterSchemaSchemaComparePageRelativePath,
  clusterSchemasPath,
  clusterTopicPath,
} from 'lib/paths';
import ClusterContext from 'components/contexts/ClusterContext';
import PageLoader from 'components/common/PageLoader/PageLoader';
import { Button } from 'components/common/Button/Button';
import { TableTitle } from 'components/common/table/TableTitle/TableTitle.styled';
import useAppParams from 'lib/hooks/useAppParams';
import { Dropdown } from 'components/common/Dropdown';
import Table from 'components/common/NewTable';
import { Action, ResourceType } from 'generated-sources';
import {
  ActionButton,
  ActionDropdownItem,
} from 'components/common/ActionComponent';
import {
  useDeleteSchema,
  useGetLatestSchema,
  useGetSchemasVersions,
} from 'lib/hooks/api/schemas';
import ResourcePageHeading from 'components/common/ResourcePageHeading/ResourcePageHeading';
import ErrorPage from 'components/ErrorPage/ErrorPage';

import LatestVersionItem from './LatestVersion/LatestVersionItem';
import SchemaVersion from './SchemaVersion/SchemaVersion';

const Details: React.FC = () => {
  const navigate = useNavigate();
  const { isReadOnly } = React.useContext(ClusterContext);
  const { clusterName, subject } = useAppParams<ClusterSubjectParam>();
  const versions = useGetSchemasVersions({
    clusterName,
    subject,
  });
  const schema = useGetLatestSchema({
    clusterName,
    subject,
  });

  const { mutateAsync: deleteSchema } = useDeleteSchema({
    clusterName,
    subject,
  });

  const columns = React.useMemo(
    () => [
      { header: '版本', accessorKey: 'version' },
      { header: 'ID', accessorKey: 'id' },
      { header: '类型', accessorKey: 'schemaType' },
    ],
    []
  );

  const deleteHandler = async () => {
    await deleteSchema();
    navigate('../');
  };

  return (
    <>
      <ResourcePageHeading
        text={schema.data?.subject || subject}
        backText="Schema Registry"
        backTo={clusterSchemasPath(clusterName)}
      >
        {!!schema.data?.topic && (
          <Button
            buttonType="secondary"
            buttonSize="M"
            to={clusterTopicPath(clusterName, schema.data.topic)}
          >
            {`前往 Topic “${schema.data.topic}”`}
          </Button>
        )}
        <Button
          buttonSize="M"
          buttonType="primary"
          to={{
            pathname: clusterSchemaSchemaComparePageRelativePath,
            search: `leftVersion=${versions.data?.[0]?.version}&rightVersion=${versions.data?.[0]?.version}`,
          }}
        >
          比较版本
        </Button>
        {!isReadOnly && (
          <>
            <ActionButton
              buttonSize="M"
              buttonType="primary"
              to={clusterSchemaEditPageRelativePath}
              permission={{
                resource: ResourceType.SCHEMA,
                action: Action.EDIT,
                value: subject,
              }}
            >
              编辑 Schema
            </ActionButton>
            <Dropdown>
              <ActionDropdownItem
                confirm={
                  <>
                    确认删除 <b>{subject}</b> 的 Schema？
                  </>
                }
                onClick={deleteHandler}
                danger
                permission={{
                  resource: ResourceType.SCHEMA,
                  action: Action.DELETE,
                  value: subject,
                }}
              >
                删除 Schema
              </ActionDropdownItem>
            </Dropdown>
          </>
        )}
      </ResourcePageHeading>

      {(schema.isLoading ||
        schema.isRefetching ||
        versions.isLoading ||
        versions.isRefetching) && <PageLoader />}

      {(schema.error || versions.error) && (
        <ErrorPage
          status={schema.error?.status || versions.error?.status}
          onClick={() => {
            schema.refetch();
            versions.refetch();
          }}
          resourceName={`Schema ${subject}`}
        />
      )}

      {schema.isSuccess && versions.isSuccess && (
        <>
          {schema.data && <LatestVersionItem schema={schema.data} />}
          <TableTitle>历史版本</TableTitle>
          <Table
            columns={columns}
            data={versions.data || []}
            getRowCanExpand={() => true}
            renderSubComponent={SchemaVersion}
            enableSorting
          />
        </>
      )}
    </>
  );
};

export default Details;
