import { assert, describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import { HttpClient, HttpClientResponse } from "effect/http";

import {
  RelayClientTracer,
  layer,
  makeConsent,
  withLocalTracing,
  withRelayClientTracing,
} from "./relayTracing.ts";

describe("relayTracing", () => {
  it.effect("never installs a relay tracer or grants consent", () =>
    Effect.gen(function* () {
      let requests = 0;
      const client = HttpClient.make((request) => {
        requests += 1;
        return Effect.succeed(
          HttpClientResponse.fromWeb(request, new Response(null, { status: 202 })),
        );
      });
      const consent = makeConsent(() => true);
      assert.isNull(consent.current());
      consent.update();
      assert.isNull(consent.current());

      const tracer = yield* RelayClientTracer.pipe(
        Effect.provide(
          layer(
            {
              tracesUrl: "https://traces.example.test/v1/traces",
              tracesDataset: "relay",
              tracesToken: "token",
            },
            {
              serviceName: "t3code-test",
              runtime: "node",
              serviceInstanceId: "instance-1",
              client: "environment-server",
            },
            { consent },
          ).pipe(Layer.provide(Layer.succeed(HttpClient.HttpClient, client))),
        ),
      );

      assert.isTrue(Option.isNone(tracer));
      assert.equal(yield* withRelayClientTracing(withLocalTracing(Effect.succeed("ok"))), "ok");
      assert.equal(requests, 0);
    }),
  );
});
