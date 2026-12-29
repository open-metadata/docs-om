import { useMemo, useState } from 'react'
import './Integrations.css'

export const Integrations = () => {
    const INTEGRATION_SERVICES = [
        {
            connector: 'API',
            services: [
                {
                    name: 'REST',
                    image: '/public/images/connectors/rest.webp',
                    link: '/v2.2.x-SNAPSHOT/connectors/api/rest',
                },
            ],
        },
        {
            connector: 'Database',
            services: [
                { name: 'Athena', image: '/public/images/connectors/athena.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/athena' },
                { name: 'Azure SQL', image: '/public/images/connectors/azuresql.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/azuresql' },
                { name: 'BigQuery', image: '/public/images/connectors/bigquery.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/bigquery' },
                { name: 'BigTable', image: '/public/images/connectors/big-table.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/bigtable' },
                { name: 'Cassandra', image: '/public/images/connectors/cassandra.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/cassandra' },
                { name: 'ClickHouse', image: '/public/images/connectors/clickhouse.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/clickhouse' },
                { name: 'ClickZetta', image: '/public/images/connectors/clickzetta.svg', link: '/v2.2.x-SNAPSHOT/connectors/database/clickzetta' },
                { name: 'Cloudberry', image: '/public/images/connectors/cloudberry.png', link: '/v2.2.x-SNAPSHOT/connectors/database/cloudberry' },
                { name: 'Cockroach', image: '/public/images/connectors/cockroach.png', link: '/v2.2.x-SNAPSHOT/connectors/database/cockroach' },
                { name: 'Couchbase', image: '/public/images/connectors/couchbase.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/couchbase' },
                { name: 'Druid', image: '/public/images/connectors/druid.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/druid' },
                { name: 'S3 Datalake', image: '/public/images/connectors/amazon-s3.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/s3-datalake' },
                { name: 'ADLS Datalake', image: '/public/images/connectors/adls.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/adls-datalake' },
                { name: 'GCS Datalake', image: '/public/images/connectors/gcs.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/gcs-datalake' },
                { name: 'Databend', image: '/public/images/connectors/databend.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/databend' },
                { name: 'Databricks', image: '/public/images/connectors/databrick.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/databricks' },
                { name: 'DB2', image: '/public/images/connectors/ibmdb2.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/db2' },
                { name: 'Domo', image: '/public/images/connectors/domo.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/domo-database' },
                { name: 'Doris', image: '/public/images/connectors/doris.png', link: '/v2.2.x-SNAPSHOT/connectors/database/doris' },
                { name: 'DynamoDB', image: '/public/images/connectors/dynamodb.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/dynamodb' },
                { name: 'Exasol', image: '/public/images/connectors/exasol.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/exasol' },
                { name: 'Glue', image: '/public/images/connectors/glue.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/glue' },
                { name: 'Greenplum', image: '/public/images/connectors/greenplum.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/greenplum' },
                { name: 'Hive', image: '/public/images/connectors/hive.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/hive' },
                { name: 'Impala', image: '/public/images/connectors/impala.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/impala' },
                { name: 'IOMETE', image: '/public/images/connectors/iomete.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/iomete' },
                { name: 'MariaDB', image: '/public/images/connectors/mariadb.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/mariadb' },
                { name: 'MongoDB', image: '/public/images/connectors/mongodb.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/mongodb' },
                { name: 'MSSQL', image: '/public/images/connectors/mssql.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/mssql' },
                { name: 'MySQL', image: '/public/images/connectors/sql.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/mysql' },
                { name: 'Neo4j', image: '/public/images/connectors/neo4j.svg', link: '/v2.2.x-SNAPSHOT/connectors/database/neo4j' },
                { name: 'Oracle', image: '/public/images/connectors/oracle.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/oracle' },
                { name: 'PostgreSQL', image: '/public/images/connectors/post.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/postgres' },
                { name: 'Presto', image: '/public/images/connectors/presto.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/presto' },
                { name: 'Redshift', image: '/public/images/connectors/redshift.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/redshift' },
                { name: 'Salesforce', image: '/public/images/connectors/salesforce.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/salesforce' },
                { name: 'Salesforce Data360', image: '/public/images/connectors/data360.png', link: '/v2.2.x-SNAPSHOT/connectors/database/data360' },
                { name: 'SAP ERP', image: '/public/images/connectors/sap-erp.png', link: '/v2.2.x-SNAPSHOT/connectors/database/sap-erp' },
                { name: 'SAP HANA', image: '/public/images/connectors/sap-hana.png', link: '/v2.2.x-SNAPSHOT/connectors/database/sap-hana' },
                { name: 'Snowflake', image: '/public/images/connectors/snowflakes.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/snowflake' },
                { name: 'SingleStore', image: '/public/images/connectors/singlestore.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/singlestore' },
                { name: 'Teradata', image: '/public/images/connectors/teradata.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/teradata' },
                { name: 'TimescaleDB', image: '/public/images/connectors/timescale.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/timescale' },
                { name: 'Trino', image: '/public/images/connectors/trino.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/trino' },
                { name: 'Unity Catalog', image: '/public/images/connectors/databrick.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/unity-catalog' },
                { name: 'Vertica', image: '/public/images/connectors/vertica.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/vertica' },
                { name: 'Pinot', image: '/public/images/connectors/pinot.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/pinotdb' },
                { name: 'SAS', image: '/public/images/connectors/sas.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/sas' },
                { name: 'SQL Lite', image: '/public/images/connectors/sqlite.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/sqlite' },
                { name: 'BurstIQ', image: '/public/images/connectors/burstiq.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/burstiq' },
                { name: 'Epic', image: '/public/images/connectors/epic.png', link: '/v2.2.x-SNAPSHOT/connectors/database/epic' },
                { name: 'QuestDB', image: '/public/images/connectors/questdb.png', link: '/v2.2.x-SNAPSHOT/connectors/database/questdb' },
                { name: 'StarRocks', image: '/public/images/connectors/starrocks.webp', link: '/v2.2.x-SNAPSHOT/connectors/database/starrocks' },
            ],
        },
        {
            connector: 'Messaging',
            services: [
                { name: 'Kafka', image: '/public/images/connectors/kafka.webp', link: '/v2.2.x-SNAPSHOT/connectors/messaging/kafka' },
                { name: 'Redpanda', image: '/public/images/connectors/redpanda.webp', link: '/v2.2.x-SNAPSHOT/connectors/messaging/redpanda' },
                { name: 'Kinesis', image: '/public/images/connectors/kinesis.webp', link: '/v2.2.x-SNAPSHOT/connectors/messaging/kinesis' },
                { name: 'NATS JetStream', image: '/public/images/connectors/nats.png', link: '/v2.2.x-SNAPSHOT/connectors/messaging/nats' },
                { name: 'Pub/Sub', image: '/public/images/connectors/pubsub.svg', link: '/v2.2.x-SNAPSHOT/connectors/messaging/pubsub' },
            ],
        },
        {
            connector: 'Dashboard',
            services: [
                { name: 'Lightdash', image: '/public/images/connectors/lightdash.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/lightdash' },
                { name: 'Grafana', image: '/public/images/connectors/grafana.png', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/grafana' },
                { name: 'Hex', image: '/public/images/connectors/hex.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/hex' },
                { name: 'Looker', image: '/public/images/connectors/looker.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/looker' },
                { name: 'Metabase', image: '/public/images/connectors/metabase.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/metabase' },
                { name: 'MicroStrategy', image: '/public/images/connectors/microstrategy.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/microstrategy' },
                { name: 'Mode', image: '/public/images/connectors/mode.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/mode' },
                { name: 'Omni', image: '/public/images/connectors/omni.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/omni' },
                { name: 'Power BI', image: '/public/images/connectors/power-bi.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/powerbi' },
                { name: 'SSRS', image: '/public/images/connectors/ssrs.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/ssrs' },
                { name: 'Redash', image: '/public/images/connectors/redash.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/redash' },
                { name: 'Sigma', image: '/public/images/connectors/sigma.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/sigma' },
                { name: 'Superset', image: '/public/images/connectors/superset.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/superset' },
                { name: 'Tableau', image: '/public/images/connectors/tableau.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/tableau' },
                { name: 'Qlik Cloud', image: '/public/images/connectors/qlikcloud.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/qlikcloud' },
                { name: 'Qlik Sense', image: '/public/images/connectors/qlik-sense.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/qliksense' },
                { name: 'QuickSight', image: '/public/images/connectors/quicksight.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/quicksight' },
                { name: 'Domo Dashboard', image: '/public/images/connectors/domo.webp', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/domo-dashboard' },
                { name: 'Rill', image: '/public/images/connectors/rill.svg', link: '/v2.2.x-SNAPSHOT/connectors/dashboard/rill' },
            ],
        },
        {
            connector: 'Pipeline',
            services: [
                { name: 'Airflow', image: '/public/images/connectors/airflow.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/airflow' },
                { name: 'Airbyte', image: '/public/images/connectors/airbyte.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/airbyte' },
                { name: 'Dagster', image: '/public/images/connectors/dagster.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/dagster' },
                { name: 'Databricks Pipeline', image: '/public/images/connectors/databrick.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/databricks-pipeline' },
                { name: 'dbt Cloud', image: '/public/images/connectors/dbtcloud.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/dbtcloud' },
                { name: 'Domo Pipeline', image: '/public/images/connectors/domo.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/domo-pipeline' },
                { name: 'Fivetran', image: '/public/images/connectors/fivetran.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/fivetran' },
                { name: 'Flink', image: '/public/images/connectors/flink.png', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/flink' },
                { name: 'Glue Pipeline', image: '/public/images/connectors/glue.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/glue-pipeline' },
                { name: 'KafkaConnect', image: '/public/images/connectors/kafka.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/kafkaconnect' },
                { name: 'NiFi', image: '/public/images/connectors/apachenifi.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/nifi' },
                { name: 'OpenLineage', image: '/public/images/connectors/openlineage.png', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/openlineage' },
                { name: 'Prefect', image: '/public/images/connectors/prefect.svg', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/prefect' },
                { name: 'Salesforce Data 360 Pipeline', image: '/public/images/connectors/data360.png', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/data360-pipeline' },
                { name: 'Spline', image: '/public/images/connectors/spline.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/spline' },
                { name: 'Tableau Pipeline', image: '/public/images/connectors/tableau.webp', link: '/v2.2.x-SNAPSHOT/connectors/pipeline/tableau-pipeline' },
            ],
        },
        {
            connector: 'ML Model',
            services: [
                { name: 'MLflow', image: '/public/images/connectors/mlflow.webp', link: '/v2.2.x-SNAPSHOT/connectors/ml-model/mlflow' },
                { name: 'SageMaker', image: '/public/images/connectors/sagemaker.webp', link: '/v2.2.x-SNAPSHOT/connectors/ml-model/sagemaker' },
            ],
        },
        {
            connector: 'Search',
            services: [
                { name: 'Elasticsearch', image: '/public/images/connectors/elasticsearch.webp', link: '/v2.2.x-SNAPSHOT/connectors/search/elasticsearch' },
                { name: 'OpenSearch', image: '/public/images/connectors/opensearch.webp', link: '/v2.2.x-SNAPSHOT/connectors/search/opensearch' },
            ],
        },
        {
            connector: 'Storage',
            services: [
                { name: 'GCS', image: '/public/images/connectors/gcs.webp', link: '/v2.2.x-SNAPSHOT/connectors/storage/gcs' },
                { name: 'S3 Storage', image: '/public/images/connectors/amazon-s3.webp', link: '/v2.2.x-SNAPSHOT/connectors/storage/s3' },
            ],
        },
        {
            connector: 'Catalogs',
            services: [
                { name: 'Alation Sink', image: '/public/images/connectors/alation.webp', link: '/v2.2.x-SNAPSHOT/connectors/metadata/alationsink' },
                { name: 'Atlas', image: '/public/images/connectors/atlas.webp', link: '/v2.2.x-SNAPSHOT/connectors/metadata/atlas' },
                { name: 'Amundsen', image: '/public/images/connectors/amundsen.webp', link: '/v2.2.x-SNAPSHOT/connectors/metadata/amundsen' },
            ],
        },
        {
            connector: 'Drive',
            services: [
                { name: 'Custom Drive', image: '/public/images/connectors/googledrive.webp', link: '/v2.2.x-SNAPSHOT/connectors/drive/custom-drive' },
                { name: 'Google Drive', image: '/public/images/connectors/googledrive.webp', link: '/v2.2.x-SNAPSHOT/connectors/drive/googledrive' },
                { name: 'SFTP', image: '/public/images/connectors/sftp.webp', link: '/v2.2.x-SNAPSHOT/connectors/drive/sftp' },
            ],
        },
    ];
    const allServices = useMemo(() => {
        const map = new Map()
        INTEGRATION_SERVICES.forEach((category) => {
            category.services.forEach((service) => {
                map.set(service.name, service)
            })
        })
        return Array.from(map.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
        )
    }, [])

    const [selectedTab, setSelectedTab] = useState('All Connectors')
    const [services, setServices] = useState(allServices)
    const [mobileServices, setMobileServices] = useState(allServices.slice(0, 12))
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)

    const handleTabClick = (tab) => {
        setSelectedTab(tab)
        setIsDropdownOpen(false)

        if (tab === 'All Connectors') {
            setServices(allServices)
            setMobileServices(allServices.slice(0, 12))
            return
        }

        const connector = INTEGRATION_SERVICES.find(
            (c) => c.connector === tab
        )

        if (!connector) return

        const sorted = [...connector.services].sort((a, b) =>
            a.name.localeCompare(b.name)
        )

        setServices(sorted)
        setMobileServices(sorted.slice(0, 12))
    }

    const loadMore = () => {
        setMobileServices((prev) =>
            prev.concat(services.slice(prev.length, prev.length + 12))
        )
    }

    return (
        <section className="integrations-section">
            <div className="integrations-card no-scrollbar">
                {/* Mobile dropdown */}
                <button
                    className="integrations-mobile-header"
                    onClick={() => setIsDropdownOpen((p) => !p)}
                >
                    {selectedTab}
                    <span className={`arrow ${isDropdownOpen ? 'open' : ''}`}><img noZoom src="/public/images/icons/arrow-down.svg" alt='Arrow down' className='arrow-down' /></span>
                </button>

                {/* Sidebar */}
                <aside
                    className={['integrations-sidebar', isDropdownOpen ? 'open' : ''].filter(Boolean).join(' ')}
                >
                    <button
                        className={['sidebar-item', selectedTab === 'All Connectors' ? 'active' : ''].filter(Boolean).join(' ')}
                        onClick={() => handleTabClick('All Connectors')}
                    >
                        All Connectors
                    </button>

                    {INTEGRATION_SERVICES.map((item) => (
                        <button
                            key={item.connector}
                            className={['sidebar-item', selectedTab === item.connector ? 'active' : ''].filter(Boolean).join(' ')}
                            onClick={() => handleTabClick(item.connector)}
                        >
                            {item.connector}
                        </button>
                    ))}
                </aside>

                {/* Desktop grid */}
                <div className="integrations-grid desktop">
                    {services.map((item) => (
                        <a
                            key={item.name}
                            href={item.link}
                            className="integration-card"
                        >
                            <img noZoom src={item.image} alt={item.name} />
                            <span>{item.name}</span>
                        </a>
                    ))}
                </div>

                {/* Mobile grid */}
                <div className="integrations-grid mobile">
                    {mobileServices.map((item) => (
                        <a
                            key={item.name}
                            href={item.link}
                            className="integration-card"
                        >
                            <img noZoom src={item.image} alt={item.name} />
                            <span>{item.name}</span>
                        </a>
                    ))}

                    {services.length > mobileServices.length && (
                        <button className="load-more" onClick={loadMore}>
                            Load More
                        </button>
                    )}
                </div>
            </div>
        </section>
    )
}
