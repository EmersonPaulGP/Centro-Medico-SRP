using CentroMedico.Application.DTOs.Medicos;
using CentroMedico.Application.DTOs.Pacientes;
using CentroMedico.Application.DTOs.Pagos;
using CentroMedico.Application.Services;
using CentroMedico.Application.Validators.Medicos;
using CentroMedico.Application.Validators.Pacientes;
using CentroMedico.Application.Validators.Pagos;
using CentroMedico.Domain.Entities;
using CentroMedico.Domain.Enums;
using CentroMedico.Domain.Interfaces;
using CentroMedico.Infrastructure.Context;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace CentroMedico.UnitTests.Services;

/// <summary>
/// Pruebas de regresión sobre el ChangeTracker real de EF Core (sin requerir SQL Server activo).
/// Capturan el estado exacto del ChangeTracker en el instante en que cada repositorio ejecutaría
/// SaveChangesAsync(), garantizando que nunca se marquen entidades de catálogo (Especialidad, Pais,
/// Concepto) como Added, Modified o Deleted.
/// </summary>
public class EfCoreTrackingRegressionTests
{
    private static CentroMedicoDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<CentroMedicoDbContext>()
            .UseSqlServer("Server=unused;Database=CentroMedico_TrackingTest;Trusted_Connection=False;")
            .Options;

        return new CentroMedicoDbContext(options);
    }

    private sealed record TrackedSnapshot(Type EntityType, object Entity, EntityState State);

    private static List<TrackedSnapshot> CaptureTrackerSnapshot(CentroMedicoDbContext context)
    {
        context.ChangeTracker.DetectChanges();
        return context.ChangeTracker.Entries()
            .Select(e => new TrackedSnapshot(e.Entity.GetType(), e.Entity, e.State))
            .ToList();
    }

    [Fact]
    public async Task MedicoService_CrearAsync_NoDebeMarcarEspecialidadEnChangeTracker()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 1, Nombre = "Cardiología", Activo = true });

        var medicoRepo = new TrackingMedicoRepository(context, catalogoRepo.Especialidades);
        var service = new MedicoService(
            medicoRepo,
            catalogoRepo,
            new CrearMedicoValidator(),
            new ActualizarMedicoValidator(),
            new AsignarEspecialidadValidator());

        var dto = new CrearMedicoDto(
            "MN-90001",
            "30111222",
            "Roberto",
            "Favaloro",
            "1144556677",
            "rfavaloro@centromedico.com",
            new List<AsignarEspecialidadDto> { new(1, "Médico de planta") });

        var resultado = await service.CrearAsync(dto);

        var snapshot = Assert.Single(medicoRepo.SaveSnapshots);
        Assert.Equal("Cardiología", resultado.Especialidades[0].Nombre);
        Assert.Contains(snapshot, s => s.EntityType == typeof(Medico) && s.State == EntityState.Added);
        Assert.Contains(snapshot, s => s.EntityType == typeof(MedicoEspecialidad) && s.State == EntityState.Added);
        Assert.DoesNotContain(snapshot, s => s.EntityType == typeof(Especialidad));
    }

    [Fact]
    public async Task MedicoService_AsignarEspecialidadAsync_NoDebeMarcarEspecialidadEnChangeTracker()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 1, Nombre = "Cardiología", Activo = true });
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 2, Nombre = "Clínica Médica", Activo = true });

        var medico = new Medico
        {
            IdMedico = 10,
            Matricula = "MN-90001",
            Dni = "30111222",
            Nombre = "Roberto",
            Apellido = "Favaloro",
            Activo = true
        };
        medico.Especialidades.Add(new MedicoEspecialidad { IdMedico = 10, IdEspecialidad = 1, Descripcion = "Planta" });
        context.Attach(medico);

        var medicoRepo = new TrackingMedicoRepository(context, catalogoRepo.Especialidades);
        var service = new MedicoService(
            medicoRepo,
            catalogoRepo,
            new CrearMedicoValidator(),
            new ActualizarMedicoValidator(),
            new AsignarEspecialidadValidator());

        await service.AsignarEspecialidadAsync(10, new AsignarEspecialidadDto(2, "Guardia"));

        Assert.Equal(2, medicoRepo.SaveSnapshots.Count);
        var snapshotAgregar = medicoRepo.SaveSnapshots[0];
        var snapshotActualizar = medicoRepo.SaveSnapshots[1];

        Assert.DoesNotContain(snapshotAgregar, s => s.EntityType == typeof(Especialidad));
        Assert.Contains(snapshotAgregar, s =>
            s.Entity is MedicoEspecialidad me && me.IdEspecialidad == 2 && s.State == EntityState.Added);

        Assert.DoesNotContain(snapshotActualizar, s => s.EntityType == typeof(Especialidad));
        Assert.Contains(snapshotActualizar, s => s.EntityType == typeof(Medico) && s.State == EntityState.Modified);
    }

    [Fact]
    public async Task MedicoService_ActualizarEspecialidadesAsync_ConservandoYAgregando_NoGeneraConflictoNiModificaCatalogo()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 1, Nombre = "Cardiología", Activo = true });
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 2, Nombre = "Clínica Médica", Activo = true });
        catalogoRepo.Especialidades.Add(new Especialidad { IdEspecialidad = 3, Nombre = "Pediatría", Activo = true });

        var medico = new Medico
        {
            IdMedico = 10,
            Matricula = "MN-90001",
            Dni = "30111222",
            Nombre = "Roberto",
            Apellido = "Favaloro",
            Activo = true
        };
        medico.Especialidades.Add(new MedicoEspecialidad { IdMedico = 10, IdEspecialidad = 1, Descripcion = "Planta" });
        medico.Especialidades.Add(new MedicoEspecialidad { IdMedico = 10, IdEspecialidad = 2, Descripcion = "Consultorio" });
        context.Attach(medico);

        var medicoRepo = new TrackingMedicoRepository(context, catalogoRepo.Especialidades);
        var service = new MedicoService(
            medicoRepo,
            catalogoRepo,
            new CrearMedicoValidator(),
            new ActualizarMedicoValidator(),
            new AsignarEspecialidadValidator());

        // Conserva 1 (actualiza descripción), elimina 2, agrega 3
        await service.ActualizarEspecialidadesAsync(10, new List<AsignarEspecialidadDto>
        {
            new(1, "Jefe de Cardiología"),
            new(3, "Interconsultas")
        });

        Assert.Equal(2, medicoRepo.SaveSnapshots.Count);
        var snapshotDiff = medicoRepo.SaveSnapshots[0];
        Assert.DoesNotContain(snapshotDiff, s => s.EntityType == typeof(Especialidad));

        var relEntries = snapshotDiff
            .Where(s => s.Entity is MedicoEspecialidad)
            .ToDictionary(s => ((MedicoEspecialidad)s.Entity).IdEspecialidad);

        Assert.Equal("Jefe de Cardiología", ((MedicoEspecialidad)relEntries[1].Entity).Descripcion);
        Assert.Equal(EntityState.Modified, relEntries[1].State);
        Assert.Equal(EntityState.Deleted, relEntries[2].State);
        Assert.Equal(EntityState.Added, relEntries[3].State);
    }

    [Fact]
    public async Task PacienteService_CrearAsync_NoDebeMarcarPaisEnChangeTracker()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        catalogoRepo.Paises.Add(new Pais { IdPais = "ARG", Nombre = "Argentina" });

        var pacienteRepo = new TrackingPacienteRepository(context, catalogoRepo.Paises);
        var service = new PacienteService(
            pacienteRepo,
            catalogoRepo,
            new CrearPacienteValidator(),
            new ActualizarPacienteValidator());

        var dto = new CrearPacienteDto(
            "40123456",
            "Ana",
            "López",
            new DateOnly(1990, 5, 10),
            "Av. Corrientes 1000",
            "ARG",
            "1122334455",
            "ana@test.com");

        var resultado = await service.CrearAsync(dto);

        var snapshot = Assert.Single(pacienteRepo.SaveSnapshots);
        Assert.Equal("Argentina", resultado.PaisNombre);
        Assert.Contains(snapshot, s => s.EntityType == typeof(Paciente) && s.State == EntityState.Added);
        Assert.DoesNotContain(snapshot, s => s.EntityType == typeof(Pais));
    }

    [Fact]
    public async Task PacienteService_ActualizarAsync_CambiandoPais_NoModificaCatalogoYRetornaNombreNuevo()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        var arg = new Pais { IdPais = "ARG", Nombre = "Argentina" };
        var chl = new Pais { IdPais = "CHL", Nombre = "Chile" };
        catalogoRepo.Paises.Add(arg);
        catalogoRepo.Paises.Add(chl);

        var paciente = new Paciente
        {
            IdPaciente = 7,
            Dni = "40123456",
            Nombre = "Ana",
            Apellido = "López",
            FNacimiento = new DateOnly(1990, 5, 10),
            Domicilio = "Av. Corrientes 1000",
            IdPais = "ARG",
            Email = "ana@test.com",
            Activo = true,
            Pais = arg
        };
        context.Attach(paciente);

        var pacienteRepo = new TrackingPacienteRepository(context, catalogoRepo.Paises);
        var service = new PacienteService(
            pacienteRepo,
            catalogoRepo,
            new CrearPacienteValidator(),
            new ActualizarPacienteValidator());

        var resultado = await service.ActualizarAsync(7, new ActualizarPacienteDto(
            "Ana",
            "López",
            new DateOnly(1990, 5, 10),
            "Av. Providencia 500",
            "CHL",
            "1122334455",
            "ana@test.com"));

        var snapshot = Assert.Single(pacienteRepo.SaveSnapshots);
        Assert.Equal("CHL", resultado.IdPais);
        Assert.Equal("Chile", resultado.PaisNombre);
        Assert.DoesNotContain(snapshot, s =>
            s.EntityType == typeof(Pais) && s.State is EntityState.Added or EntityState.Modified or EntityState.Deleted);
    }

    [Fact]
    public async Task PagoService_RegistrarPagoAsync_NoDebeMarcarConceptoNiPacienteNiTurnoComoAdded()
    {
        using var context = CreateDbContext();
        var catalogoRepo = new FakeCatalogoRepository();
        catalogoRepo.Conceptos.Add(new Concepto { IdConcepto = 1, Descripcion = "Consulta Médica General" });
        catalogoRepo.PagosEstados.Add(new PagoEstado { IdEstado = (byte)EstadoPagoEnum.Aprobado, Descripcion = "Aprobado" });

        var pacienteRepo = new FakePacienteRepository();
        pacienteRepo.Pacientes.Add(new Paciente { IdPaciente = 5, Dni = "30111222", Nombre = "Lucía", Apellido = "Gómez", Activo = true });

        var turnoRepo = new FakeTurnoRepository();
        turnoRepo.Turnos.Add(new Turno { IdTurno = 10, IdPaciente = 5, IdMedico = 1, IdEstado = (short)EstadoTurnoEnum.Pendiente });

        var pagoRepo = new TrackingPagoRepository(context, pacienteRepo.Pacientes, catalogoRepo.Conceptos, catalogoRepo.PagosEstados, turnoRepo.Turnos);
        var service = new PagoService(pagoRepo, pacienteRepo, catalogoRepo, turnoRepo, new RegistrarPagoValidator());

        var resultado = await service.RegistrarPagoAsync(new RegistrarPagoDto(5, 10, 1, 15000m, "Efectivo", null));

        var snapshot = Assert.Single(pagoRepo.SaveSnapshots);
        Assert.Equal("Consulta Médica General", resultado.ConceptoDescripcion);
        Assert.Contains(snapshot, s => s.EntityType == typeof(Pago) && s.State == EntityState.Added);
        Assert.DoesNotContain(snapshot, s => s.EntityType == typeof(Concepto));
        Assert.DoesNotContain(snapshot, s => s.EntityType == typeof(Paciente));
        Assert.DoesNotContain(snapshot, s => s.EntityType == typeof(Turno));
    }

    private sealed class TrackingMedicoRepository : IMedicoRepository
    {
        private readonly CentroMedicoDbContext _context;
        private readonly List<Especialidad> _especialidades;
        public List<List<TrackedSnapshot>> SaveSnapshots { get; } = new();

        public TrackingMedicoRepository(CentroMedicoDbContext context, List<Especialidad> especialidades)
        {
            _context = context;
            _especialidades = especialidades;
        }

        public Task<bool> ExisteMatriculaAsync(string matricula, int? ignorarIdMedico = null, CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task<bool> ExisteDniAsync(string dni, int? ignorarIdMedico = null, CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task<(IReadOnlyList<Medico> Items, int Total)> ObtenerFiltradosAsync(string? busqueda, int? idEspecialidad, bool? soloActivos, int pagina, int registrosPorPagina, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Medico?> ObtenerConEspecialidadesPorIdAsync(int idMedico, CancellationToken cancellationToken = default)
        {
            var medico = _context.ChangeTracker.Entries<Medico>().FirstOrDefault(e => e.Entity.IdMedico == idMedico)?.Entity;
            if (medico == null) return Task.FromResult<Medico?>(null);

            // Solo hidratar para el DTO de retorno después de capturar snapshots
            if (SaveSnapshots.Count > 0)
            {
                return Task.FromResult<Medico?>(new Medico
                {
                    IdMedico = medico.IdMedico,
                    Matricula = medico.Matricula,
                    Dni = medico.Dni,
                    Nombre = medico.Nombre,
                    Apellido = medico.Apellido,
                    Telefono = medico.Telefono,
                    Email = medico.Email,
                    Activo = medico.Activo,
                    FechaAlta = medico.FechaAlta,
                    FechaModificacion = medico.FechaModificacion,
                    Especialidades = medico.Especialidades.Select(me => new MedicoEspecialidad
                    {
                        IdMedico = me.IdMedico,
                        IdEspecialidad = me.IdEspecialidad,
                        Descripcion = me.Descripcion,
                        Especialidad = _especialidades.First(e => e.IdEspecialidad == me.IdEspecialidad)
                    }).ToList()
                });
            }

            return Task.FromResult<Medico?>(medico);
        }

        public async Task<Medico> CrearAsync(Medico medico, CancellationToken cancellationToken = default)
        {
            await _context.Medicos.AddAsync(medico, cancellationToken);
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
            medico.IdMedico = 1;
            return medico;
        }

        public Task ActualizarAsync(Medico medico, CancellationToken cancellationToken = default)
        {
            if (_context.Entry(medico).State == EntityState.Detached)
            {
                _context.Medicos.Update(medico);
            }
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
            return Task.CompletedTask;
        }

        public async Task ActualizarEspecialidadesAsync(int idMedico, IEnumerable<MedicoEspecialidad> nuevasEspecialidades, CancellationToken cancellationToken = default)
        {
            var existentes = _context.ChangeTracker.Entries<MedicoEspecialidad>()
                .Select(e => e.Entity)
                .Where(me => me.IdMedico == idMedico)
                .ToList();

            var nuevasPorId = nuevasEspecialidades
                .DistinctBy(me => me.IdEspecialidad)
                .ToDictionary(me => me.IdEspecialidad);

            var aEliminar = existentes.Where(e => !nuevasPorId.ContainsKey(e.IdEspecialidad)).ToList();
            if (aEliminar.Count > 0)
            {
                _context.MedicosEspecialidades.RemoveRange(aEliminar);
            }

            var existentesPorId = existentes.ToDictionary(e => e.IdEspecialidad);
            foreach (var (idEspecialidad, nueva) in nuevasPorId)
            {
                if (existentesPorId.TryGetValue(idEspecialidad, out var existente))
                {
                    existente.Descripcion = nueva.Descripcion;
                }
                else
                {
                    await _context.MedicosEspecialidades.AddAsync(new MedicoEspecialidad
                    {
                        IdMedico = idMedico,
                        IdEspecialidad = idEspecialidad,
                        Descripcion = nueva.Descripcion
                    }, cancellationToken);
                }
            }

            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
        }

        public async Task AgregarEspecialidadAsync(MedicoEspecialidad especialidad, CancellationToken cancellationToken = default)
        {
            await _context.MedicosEspecialidades.AddAsync(especialidad, cancellationToken);
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
        }

        public Task EliminarEspecialidadAsync(int idMedico, int idEspecialidad, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();
    }

    private sealed class TrackingPacienteRepository : IPacienteRepository
    {
        private readonly CentroMedicoDbContext _context;
        private readonly List<Pais> _paises;
        public List<List<TrackedSnapshot>> SaveSnapshots { get; } = new();

        public TrackingPacienteRepository(CentroMedicoDbContext context, List<Pais> paises)
        {
            _context = context;
            _paises = paises;
        }

        public Task<bool> ExisteDniAsync(string dni, int? ignorarIdPaciente = null, CancellationToken cancellationToken = default)
            => Task.FromResult(false);

        public Task<Paciente?> ObtenerPorIdAsync(int idPaciente, CancellationToken cancellationToken = default)
        {
            var paciente = _context.ChangeTracker.Entries<Paciente>().FirstOrDefault(e => e.Entity.IdPaciente == idPaciente)?.Entity;
            if (paciente == null) return Task.FromResult<Paciente?>(null);

            if (SaveSnapshots.Count > 0)
            {
                return Task.FromResult<Paciente?>(new Paciente
                {
                    IdPaciente = paciente.IdPaciente,
                    Dni = paciente.Dni,
                    Nombre = paciente.Nombre,
                    Apellido = paciente.Apellido,
                    FNacimiento = paciente.FNacimiento,
                    Domicilio = paciente.Domicilio,
                    IdPais = paciente.IdPais,
                    Telefono = paciente.Telefono,
                    Email = paciente.Email,
                    Observacion = paciente.Observacion,
                    Activo = paciente.Activo,
                    FechaAlta = paciente.FechaAlta,
                    FechaModificacion = paciente.FechaModificacion,
                    Pais = _paises.First(p => p.IdPais == paciente.IdPais)
                });
            }

            return Task.FromResult<Paciente?>(paciente);
        }

        public Task<Paciente?> ObtenerPorDniAsync(string dni, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<(IReadOnlyList<Paciente> Items, int Total)> ObtenerFiltradosAsync(string? busqueda, string? idPais, bool? soloActivos, int pagina, int registrosPorPagina, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public async Task<Paciente> AgregarAsync(Paciente paciente, CancellationToken cancellationToken = default)
        {
            await _context.Pacientes.AddAsync(paciente, cancellationToken);
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
            paciente.IdPaciente = 1;
            return paciente;
        }

        public Task ActualizarAsync(Paciente paciente, CancellationToken cancellationToken = default)
        {
            if (_context.Entry(paciente).State == EntityState.Detached)
            {
                _context.Pacientes.Update(paciente);
            }
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
            return Task.CompletedTask;
        }
    }

    private sealed class TrackingPagoRepository : IPagoRepository
    {
        private readonly CentroMedicoDbContext _context;
        private readonly List<Paciente> _pacientes;
        private readonly List<Concepto> _conceptos;
        private readonly List<PagoEstado> _estados;
        private readonly List<Turno> _turnos;
        public List<List<TrackedSnapshot>> SaveSnapshots { get; } = new();

        public TrackingPagoRepository(
            CentroMedicoDbContext context,
            List<Paciente> pacientes,
            List<Concepto> conceptos,
            List<PagoEstado> estados,
            List<Turno> turnos)
        {
            _context = context;
            _pacientes = pacientes;
            _conceptos = conceptos;
            _estados = estados;
            _turnos = turnos;
        }

        public Task<Pago?> ObtenerPorIdAsync(int idPago, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public Task<Pago?> ObtenerPorIdConDetalleAsync(int idPago, CancellationToken cancellationToken = default)
        {
            var pago = _context.ChangeTracker.Entries<Pago>().FirstOrDefault(e => e.Entity.IdPago == idPago)?.Entity;
            if (pago == null) return Task.FromResult<Pago?>(null);

            return Task.FromResult<Pago?>(new Pago
            {
                IdPago = pago.IdPago,
                Fecha = pago.Fecha,
                IdPaciente = pago.IdPaciente,
                IdTurno = pago.IdTurno,
                IdConcepto = pago.IdConcepto,
                Monto = pago.Monto,
                IdEstado = pago.IdEstado,
                MetodoPago = pago.MetodoPago,
                Observacion = pago.Observacion,
                FechaAlta = pago.FechaAlta,
                Paciente = _pacientes.First(p => p.IdPaciente == pago.IdPaciente),
                Concepto = _conceptos.First(c => c.IdConcepto == pago.IdConcepto),
                PagoEstado = _estados.First(e => e.IdEstado == pago.IdEstado),
                Turno = pago.IdTurno.HasValue ? _turnos.FirstOrDefault(t => t.IdTurno == pago.IdTurno.Value) : null
            });
        }

        public Task<(IReadOnlyList<Pago> Items, int Total)> ObtenerFiltradosAsync(int? idPaciente, byte? idConcepto, byte? idEstado, DateTime? desde, DateTime? hasta, int pagina, int registrosPorPagina, CancellationToken cancellationToken = default)
            => throw new NotImplementedException();

        public async Task<Pago> AgregarAsync(Pago pago, CancellationToken cancellationToken = default)
        {
            await _context.Pagos.AddAsync(pago, cancellationToken);
            SaveSnapshots.Add(CaptureTrackerSnapshot(_context));
            pago.IdPago = 1;
            return pago;
        }
    }
}
