"""Send ADK's existing OpenTelemetry spans to our local Phoenix server."""

import os
from threading import Lock

from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from phoenix.otel import HTTPSpanExporter


_setup_lock = Lock()
_PROCESSOR_MARKER = "_agentic_ai_101_phoenix_processor"


def setup_tracing() -> TracerProvider | None:
    """Attach one Phoenix exporter after the runtime has loaded the root .env.

    ADK web already owns a tracer provider, including its browser trace view.
    Reuse it so both ADK and Phoenix receive the same agent/model/tool spans.
    A plain Python runner gets a provider here if it does not have one yet.
    Restart ADK after changing tracing settings in .env.
    """
    if os.getenv("ENABLE_TRACING", "true").strip().lower() not in {
        "true", "1", "yes", "on"
    }:
        return None

    with _setup_lock:
        provider = trace.get_tracer_provider()
        if not isinstance(provider, TracerProvider):
            if not isinstance(provider, trace.ProxyTracerProvider):
                raise RuntimeError(
                    "The workshop needs an OpenTelemetry SDK tracer provider. "
                    "Restart with the documented adk web command."
                )
            provider = TracerProvider(
                resource=Resource.create({"service.name": "agentic-ai-101"})
            )
            trace.set_tracer_provider(provider)

        # Keep the marker on the provider: ADK can reload an agent module.
        if getattr(provider, _PROCESSOR_MARKER, None) is not None:
            return provider

        exporter = HTTPSpanExporter(
            endpoint=os.getenv(
                "PHOENIX_COLLECTOR_ENDPOINT",
                "http://127.0.0.1:6006/v1/traces",
            ),
            # Supported by the pinned Phoenix server. This works even when
            # ADK created the provider before our .env was loaded.
            headers={
                "x-project-name": os.getenv(
                    "PHOENIX_PROJECT_NAME", "agentic-ai-101"
                )
            },
            timeout=5,
        )
        processor = BatchSpanProcessor(exporter, schedule_delay_millis=1000)
        provider.add_span_processor(processor)
        setattr(provider, _PROCESSOR_MARKER, processor)
        return provider
