using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace Shbys.HIMS.Infrastructure.Persistence.Dapper;

public interface ISqlConnectionFactory
{
    SqlConnection Create();
    /// <summary>Read-only connection (routes to an Always On secondary replica when configured).</summary>
    SqlConnection CreateReadOnly();
}

public sealed class SqlConnectionFactory(IConfiguration config) : ISqlConnectionFactory
{
    private readonly string _write = config.GetConnectionString("Default")!;
    private readonly string _read  = config.GetConnectionString("ReadOnly")
                                     ?? config.GetConnectionString("Default")!;

    public SqlConnection Create() => new(_write);
    public SqlConnection CreateReadOnly() => new(_read);
}
