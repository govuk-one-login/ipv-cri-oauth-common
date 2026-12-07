import { Logger } from "@aws-lambda-powertools/logger";
import { MiddlewareObj, Request } from "@middy/core";
import { getClientSessionId } from "../../common/utils/request-utils";

const setGovUkSigningJourneyIdMiddleware = (logger: Logger): MiddlewareObj => {
    const before = (request: Request) => {
        const clientSessionId = getClientSessionId(request.event) || request.event.body?.clientSessionId;

        logger.appendKeys({ govuk_signin_journey_id: clientSessionId });
    };

    return {
        before,
    };
};

export default setGovUkSigningJourneyIdMiddleware;
