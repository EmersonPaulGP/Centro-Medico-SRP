using System.Reflection;
using CentroMedico.Api.Controllers.v1;
using CentroMedico.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Xunit;

namespace CentroMedico.UnitTests.Security;

/// <summary>
/// Pruebas de regresión sobre atributos [Authorize] para garantizar que la matriz RBAC
/// de los controladores coincida con las necesidades operativas del frontend.
/// </summary>
public class ControllerAuthorizationPolicyTests
{
    private static string[] ParseRoles(AuthorizeAttribute? attr) =>
        string.IsNullOrWhiteSpace(attr?.Roles)
            ? []
            : attr.Roles.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    [Fact]
    public void DashboardController_ClaseNoDebeRestringirPorRolParaPermitirProximosTurnosARecepcionista()
    {
        var classAuthorize = typeof(DashboardController).GetCustomAttribute<AuthorizeAttribute>();

        Assert.NotNull(classAuthorize);
        Assert.True(string.IsNullOrWhiteSpace(classAuthorize!.Roles));
    }

    [Theory]
    [InlineData(nameof(DashboardController.ObtenerResumen))]
    [InlineData(nameof(DashboardController.ObtenerTurnosPorEspecialidad))]
    [InlineData(nameof(DashboardController.ObtenerRecaudacionMensual))]
    public void DashboardController_EndpointsEjecutivos_SoloAdministrador(string methodName)
    {
        var method = typeof(DashboardController).GetMethod(methodName);
        Assert.NotNull(method);

        var roles = ParseRoles(method!.GetCustomAttribute<AuthorizeAttribute>());
        Assert.Equal([Roles.Administrador], roles);
    }

    [Fact]
    public void DashboardController_ProximosTurnos_PermiteAdministradorYRecepcionista()
    {
        var method = typeof(DashboardController).GetMethod(nameof(DashboardController.ObtenerProximosTurnos));
        Assert.NotNull(method);

        var roles = ParseRoles(method!.GetCustomAttribute<AuthorizeAttribute>());
        Assert.Contains(Roles.Administrador, roles);
        Assert.Contains(Roles.Recepcionista, roles);
        Assert.DoesNotContain(Roles.Medico, roles);
    }

    [Fact]
    public void MedicosController_LecturaPermiteLosTresRoles_MutacionesSoloAdministrador()
    {
        var classAuthorize = typeof(MedicosController).GetCustomAttribute<AuthorizeAttribute>();
        Assert.NotNull(classAuthorize);

        var classRoles = ParseRoles(classAuthorize);
        Assert.Contains(Roles.Administrador, classRoles);
        Assert.Contains(Roles.Recepcionista, classRoles);
        Assert.Contains(Roles.Medico, classRoles);

        string[] readMethods =
        [
            nameof(MedicosController.ListarMedicos),
            nameof(MedicosController.ObtenerMedicoPorId)
        ];

        foreach (var name in readMethods)
        {
            var method = typeof(MedicosController).GetMethod(name);
            Assert.NotNull(method);
            Assert.Null(method!.GetCustomAttribute<AuthorizeAttribute>());
        }

        string[] writeMethods =
        [
            nameof(MedicosController.CrearMedico),
            nameof(MedicosController.ActualizarMedico),
            nameof(MedicosController.CambiarEstado),
            nameof(MedicosController.DarDeBaja),
            nameof(MedicosController.ActualizarEspecialidades),
            nameof(MedicosController.AsignarEspecialidad),
            nameof(MedicosController.RemoverEspecialidad)
        ];

        foreach (var name in writeMethods)
        {
            var method = typeof(MedicosController).GetMethod(name);
            Assert.NotNull(method);
            var methodRoles = ParseRoles(method!.GetCustomAttribute<AuthorizeAttribute>());
            Assert.Equal([Roles.Administrador], methodRoles);
        }
    }
}
