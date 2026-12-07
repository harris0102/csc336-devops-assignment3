pipeline {
    agent any

    environment {
        NETWORK_NAME = 'devops-net'
        DB_CONTAINER = 'db-container'
        APP_CONTAINER = 'web-app'
        APP_IMAGE = 'csc336-web-app:latest'
        TEST_IMAGE = 'csc336-selenium-tests:latest'
        LINT_CONTAINER = 'lint-runner'
        TEST_CONTAINER = 'selenium-runner'
    }

    stages {
        stage('Stage 1: Code Linting') {
            steps {
                checkout scm
                sh '''
                    docker rm -f ${LINT_CONTAINER} || true
                    docker create --name ${LINT_CONTAINER} -w /app node:20-alpine sh -c "npm install && npm run lint"
                    docker cp ./app/. ${LINT_CONTAINER}:/app/
                    docker start -a ${LINT_CONTAINER}
                    docker rm -f ${LINT_CONTAINER} || true
                '''
            }
        }

        stage('Stage 2: Code Build') {
            steps {
                sh '''
                    docker build -t ${APP_IMAGE} ./app
                '''
            }
        }

        stage('Stage 3: Containerized Deployment') {
            steps {
                sh '''
                    docker rm -f ${APP_CONTAINER} ${DB_CONTAINER} || true
                    docker network rm ${NETWORK_NAME} || true
                    docker network create ${NETWORK_NAME}

                    docker run -d --name ${DB_CONTAINER} --network ${NETWORK_NAME} mongo:6
                    docker run -d --name ${APP_CONTAINER} --network ${NETWORK_NAME} \
                        -e MONGO_URI="mongodb://${DB_CONTAINER}:27017/devopsdb" \
                        -p 3000:3000 ${APP_IMAGE}

                    sleep 5
                    docker run --rm --network ${NETWORK_NAME} curlimages/curl:latest -f http://${APP_CONTAINER}:3000
                '''
            }
        }

        stage('Stage 4: Containerized Selenium Testing') {
            steps {
                sh '''
                    mkdir -p reports
                    docker rm -f ${TEST_CONTAINER} || true
                    docker build -t ${TEST_IMAGE} ./tests
                    docker create --name ${TEST_CONTAINER} --network ${NETWORK_NAME} ${TEST_IMAGE}
                    docker start -a ${TEST_CONTAINER}
                '''
            }
            post {
                always {
                    sh '''
                        docker cp ${TEST_CONTAINER}:/reports/report.xml ./reports/report.xml || true
                        docker rm -f ${TEST_CONTAINER} || true
                    '''
                    junit 'reports/report.xml'
                    archiveArtifacts artifacts: 'reports/report.xml', allowEmptyArchive: true
                }
            }
        }
    }

    post {
        always {
            emailext(
                subject: "Jenkins Pipeline ${currentBuild.currentResult}: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
                body: """
                    <p><b>Build Number:</b> ${env.BUILD_NUMBER}</p>
                    <p><b>Status:</b> ${currentBuild.currentResult}</p>
                    <p><b>Build URL:</b> <a href="${env.BUILD_URL}">${env.BUILD_URL}</a></p>
                """,
                mimeType: 'text/html',
                to: 'harris.ahmad.010@gmail.com',
                attachmentsPattern: 'reports/report.xml'
            )
        }
    }
}
