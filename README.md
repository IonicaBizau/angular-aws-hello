# Angular + AWS Hello World

A minimal full-stack starter: an **Angular** web page calls an **AWS Lambda** function through an **HTTP API**, and shows the reply.

It is small enough to read in five minutes, so it works well as a first step into Angular + serverless AWS.

```mermaid
flowchart LR
    A[Browser<br/>Angular app] -- GET /api/hello --> B[API Gateway<br/>HTTP API]
    B --> C[AWS Lambda<br/>Node.js 22]
    C -- JSON --> A
```

## What it does

1. You open the page and click **Call AWS Lambda**.
2. Angular sends `GET /api/hello`.
3. The Lambda function replies with:

   ```json
   { "message": "Hello World from AWS Lambda!", "timestamp": "2026-01-01T12:00:00.000Z" }
   ```

4. The page shows the message and the time it was loaded.

## Project structure

```
angular-aws-hello/
├── backend/                  # AWS side (deployed with AWS SAM)
│   ├── template.yaml         # Defines the Lambda function and the HTTP API
│   └── hello/
│       └── index.mjs         # The Lambda function code
└── frontend/                 # Angular app
    ├── angular.json
    ├── package.json
    └── src/
        ├── proxy.conf.json   # Sends /api/* to the local backend during development
        └── app/
            ├── app.ts        # Component logic (calls the API)
            ├── app.html      # Page template
            └── app.config.ts # App providers (HttpClient)
```

## Prerequisites

| Tool | Why you need it | Install |
| --- | --- | --- |
| Node.js 22+ and npm | Run and build the Angular app | [nodejs.org](https://nodejs.org/) |
| AWS SAM CLI | Run the Lambda locally and deploy it | [Install guide](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) |
| Docker | Needed by SAM to run Lambda locally | [docker.com](https://www.docker.com/get-started/) |
| AWS CLI + an AWS account | Only for deploying | [Install guide](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) |

## Run it locally

You need **two terminals**: one for the backend and one for the frontend.

**Terminal 1 – backend** (starts the API on http://localhost:3000)

```bash
cd backend
sam build
sam local start-api
```

Check that it works: open http://localhost:3000/api/hello in your browser.

**Terminal 2 – frontend** (starts the app on http://localhost:4200)

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200 and click **Call AWS Lambda**.

> **How do the two talk to each other?** During development, Angular's dev server forwards every `/api/...` request to `http://localhost:3000` (see `frontend/src/proxy.conf.json`). That way the frontend code just calls `/api/hello` and never needs a hard-coded URL.

## Run the tests

```bash
cd frontend
npm test
```

Tests use [Vitest](https://vitest.dev/) and check that the page renders and shows the Lambda message.

## Deploy the backend to AWS

Make sure the AWS CLI is signed in (`aws sts get-caller-identity` should print your account), then:

```bash
cd backend
sam build
sam deploy --guided
```

`--guided` asks a few questions the first time (stack name, region, …) and saves your answers in `samconfig.toml`, so next time `sam deploy` is enough.

When it finishes, look for **`HelloApiUrl`** in the outputs: that is your live endpoint, for example
`https://abc123.execute-api.eu-central-1.amazonaws.com/api/hello`.

### Remove everything from AWS

```bash
cd backend
sam delete
```

## Hosting the frontend

`npm run build` (in `frontend/`) creates a static site in `frontend/dist/frontend/browser/`. You can host it anywhere that serves static files (S3 + CloudFront, AWS Amplify, GitHub Pages, …).

The app calls the **relative** path `/api/hello`, so in production the simplest setup is to serve the site and the API from the **same domain** — for example a CloudFront distribution that routes `/api/*` to the HTTP API and everything else to S3.

If you host them on different domains instead, you need to:

1. change the URL in `frontend/src/app/app.ts` to your `HelloApiUrl`, and
2. enable CORS on the HTTP API so the browser is allowed to call it.

## Make it your own

- **Change the message:** edit `backend/hello/index.mjs`.
- **Add a new endpoint:** add another function (or event) in `backend/template.yaml`, with a path under `/api/`.
- **Change the page:** edit `frontend/src/app/app.html` and `app.css`.

## Tech stack

- [Angular 22](https://angular.dev/) – standalone components and signals
- [AWS Lambda](https://aws.amazon.com/lambda/) – Node.js 22 runtime
- [Amazon API Gateway HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api.html)
- [AWS SAM](https://aws.amazon.com/serverless/sam/) – infrastructure as code

## License

[MIT](LICENSE)
