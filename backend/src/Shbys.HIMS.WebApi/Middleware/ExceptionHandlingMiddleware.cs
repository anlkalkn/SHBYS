using System.Text.Json;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Shbys.HIMS.Application.Common.Models;

namespace Shbys.HIMS.WebApi.Middleware;

/// <summary>Translates exceptions into RFC 7807 ProblemDetails with a stable, localizable errorCode.</summary>
public sealed class ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
{
    public async Task Invoke(HttpContext ctx)
    {
        try { await next(ctx); }
        catch (ValidationException ex)
        {
            var errors = ex.Errors
                .GroupBy(e => e.PropertyName)
                .ToDictionary(g => Camel(g.Key), g => g.Select(e => e.ErrorMessage).ToArray());
            await Write(ctx, StatusCodes.Status400BadRequest, "Validation failed",
                ErrorCodes.ValidationFailed, errors);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception ({CorrelationId})", ctx.TraceIdentifier);
            await Write(ctx, StatusCodes.Status500InternalServerError, "An unexpected error occurred",
                "server.unexpected", null);
        }
    }

    private static string Camel(string s) =>
        string.IsNullOrEmpty(s) ? s : char.ToLowerInvariant(s[0]) + s[1..];

    private static async Task Write(HttpContext ctx, int status, string title, string errorCode,
        IDictionary<string, string[]>? errors)
    {
        var problem = new ProblemDetails { Status = status, Title = title };
        problem.Extensions["errorCode"] = errorCode;
        problem.Extensions["correlationId"] = ctx.TraceIdentifier;
        if (errors is not null) problem.Extensions["errors"] = errors;

        ctx.Response.StatusCode = status;
        ctx.Response.ContentType = "application/problem+json";
        await ctx.Response.WriteAsync(JsonSerializer.Serialize(problem,
            new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }));
    }
}
