<?xml version="1.0" encoding="UTF-8"?>
<!-- 3 Presentación de todos los datos
     Creen una plantilla XSLT que genere un fichero .html en el que se muestren 
     todos los datos de cada ciclo formativo con una presentación cuidada, 
     utilizando encabezados, párrafos y listas. -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:template match="/">
    <html>
      <h1>Formación Profesional</h1>
        <xsl:apply-templates />
    </html>  
  </xsl:template>
  <xsl:template match="ciclos">
    <h2>Ciclos Formativos</h2>
    <xsl:apply-templates />
  </xsl:template>
  <xsl:template match="ciclo">
    <h3><xsl:value-of select="nombre"/></h3>
    <p>Ciclo Formativo de Grado <xsl:value-of select="grado"/>. 
      Código: "<xsl:value-of select="@id"/>". 
      Decreto del año <xsl:value-of select="decretoTitulo/@año"/>.</p>
  </xsl:template>
  <xsl:template match="cursos_especializacion">
    <h2>Cursos de Especialización</h2>
    <xsl:apply-templates />
  </xsl:template>
  <xsl:template match="curso_especializacion">
    <h3><xsl:value-of select="nombre"/></h3>
    <p>Curso de Especialización. Código: "<xsl:value-of select="@id"/>". 
      Decreto del año <xsl:value-of select="decretoTitulo/@año"/>.</p>
    <p>Acceso desde los ciclos:</p>
    <ul>
      <xsl:for-each select="ciclo_previo">
        <xsl:choose>
          <xsl:when test="//ciclo[@id = current()]">
          <li><xsl:value-of select="."/>: <xsl:value-of select="//ciclo[@id = current()]/nombre"/></li>
          </xsl:when>
          <xsl:otherwise>
            <li><xsl:value-of select="."/></li>
          </xsl:otherwise>
        </xsl:choose>
        <!-- <li><xsl:value-of select="."/></li> -->
      </xsl:for-each>
      </ul>
  </xsl:template>
</xsl:stylesheet>