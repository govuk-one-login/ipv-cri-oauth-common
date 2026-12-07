import { APIGatewayProxyEvent } from "aws-lambda";
import { InvalidRequestError } from "./errors";
import { base64url } from "jose";
import { randomBytes } from "node:crypto";

const getHeaderValue = (event: APIGatewayProxyEvent, desiredHeader: string) => {
    // https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html
    const matchingMultiValueHeader = Object.keys(event?.multiValueHeaders ?? {}).find(
        (header) => header.toLowerCase().trim() === desiredHeader,
    );
    const matchingHeadersLength =
        matchingMultiValueHeader && (event?.multiValueHeaders[matchingMultiValueHeader]?.length as number);
    if (matchingHeadersLength && +matchingHeadersLength > 1) {
        throw new InvalidRequestError(
            `Unexpected quantity of ${desiredHeader} headers encountered: ${matchingHeadersLength}`,
        );
    } else {
        const matchingHeader: string = Object.keys(event?.headers ?? {}).find(
            (header) => header.toLowerCase().trim() === desiredHeader,
        ) as string;
        return matchingHeader && event.headers[matchingHeader];
    }
};

export const getClientIpAddress = (event: APIGatewayProxyEvent) => {
    return getHeaderValue(event, "x-forwarded-for");
};

export const getEncodedDeviceInformation = (event: APIGatewayProxyEvent) => {
    return getHeaderValue(event, "txma-audit-encoded");
};

export const getSessionId = (event: APIGatewayProxyEvent) => {
    const sessionIdHeader = getHeaderValue(event, "session-id");
    if (!sessionIdHeader) {
        throw new InvalidRequestError("Invalid request: Missing session-id header");
    }
    return sessionIdHeader;
};

export const getClientSessionId = (event: APIGatewayProxyEvent) => {
    return getHeaderValue(event, "client-session-id");
};

export const generateAuthCode = (): string => base64url.encode(randomBytes(32));
